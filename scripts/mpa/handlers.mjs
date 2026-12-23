import { parseAgreementSearchHtml } from "./parseSearchHtml.mjs";
import { parseStartPaymentHtml } from "./parseStartPaymentHtml.mjs";
import { postMpaForm } from "./upstream.mjs";

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function sameOriginOk(req) {
  const site = req.headers["sec-fetch-site"];
  if (!site) return true;
  return site === "same-origin" || site === "none";
}

function sendJson(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(body));
}

const CATEGORY_IDS = new Map(
  [
    ["SERVICIOS PUBLICOS", 1],
    ["CELULARES, INTERNET Y TELEVISION", 2],
    ["PRENSA Y SUSCRIPCIONES", 3],
    ["SALUD", 4],
    ["INMOBILIARIAS", 5],
    ["IMPUESTOS Y PAGOS OFICIALES", 6],
    ["CONJUNTOS RESIDENCIALES", 7],
    ["ENTIDADES EDUCATIVAS", 8],
    ["TRANSPORTE PUBLICO Y DE CARGA", 9],
    ["GREMIOS Y FUNDACIONES", 10],
    ["CONSTRUCTORAS", 11],
    ["VIAJES Y TURISMO", 12],
    ["NOTARIAS", 13],
    ["SEGUROS Y FIDUCIARIA", 14],
    ["OTROS", 15],
  ].map(([name, id]) => [name, id]),
);

function mapCategoryId(categoryName) {
  const key = String(categoryName || "").toUpperCase().trim();
  return CATEGORY_IDS.get(key) ?? null;
}

/** @param {import('http').IncomingMessage} req @param {import('http').ServerResponse} res */
export async function handleMpaApi(req, res) {
  if (req.method !== "POST") {
    sendJson(res, 405, { ok: false, error: "Método no permitido" });
    return;
  }
  if (!sameOriginOk(req)) {
    sendJson(res, 403, { ok: false, error: "Origen no permitido" });
    return;
  }

  let body;
  try {
    body = await readJson(req);
  } catch {
    sendJson(res, 400, { ok: false, error: "JSON inválido" });
    return;
  }

  const path = new URL(req.url || "", "http://local").pathname;

  try {
    if (path === "/api/mpa/agreements/search") {
      await searchAgreements(body, res);
      return;
    }
    if (path === "/api/mpa/agreements/start") {
      await startAgreement(body, res);
      return;
    }
    if (path === "/api/mpa/products/start") {
      await startProduct(body, res);
      return;
    }
    sendJson(res, 404, { ok: false, error: "Ruta no encontrada" });
  } catch (err) {
    sendJson(res, 502, {
      ok: false,
      error: err instanceof Error ? err.message : "Error al consultar mipagoamigo",
    });
  }
}

async function searchAgreements(body, res) {
  const name = String(body.name ?? "").trim();
  const categoryId = body.categoryId != null && body.categoryId !== "" ? String(body.categoryId) : "";
  const foo = String(body.foo ?? "");
  if (!foo) {
    sendJson(res, 400, { ok: false, error: "Falta token reCAPTCHA (foo)" });
    return;
  }

  const upstream = await postMpaForm(
    "/MPA_WebSite/ServicePayments/GetAgreementSearchResult?Length=15",
    {
      name,
      categoryId,
      previousName: name ? encodeURIComponent(name) : "",
      previousCategoryId: categoryId || "-1",
      foo,
    },
  );

  if (!upstream.ok || upstream.blocked) {
    sendJson(res, 502, {
      ok: false,
      blocked: true,
      error: "El portal de mipagoamigo no respondió (WAF o sesión).",
    });
    return;
  }

  const parsed = parseAgreementSearchHtml(upstream.html);
  const items = parsed.items.map((row) => ({
    id: row.id,
    name: row.name,
    categoryId: mapCategoryId(row.categoryName),
    categoryName: row.categoryName,
    city: row.city,
  }));

  sendJson(res, 200, {
    ok: true,
    source: "mpa",
    items,
    total: items.length,
    page: parsed.page,
    pageCount: parsed.pageCount,
    query: name,
    categoryId: categoryId ? Number(categoryId) : null,
  });
}

async function startAgreement(body, res) {
  const foo = String(body.foo ?? "");
  const agreementName = String(body.name ?? "").trim();
  const id = body.id != null && body.id !== "" ? String(body.id) : "";
  const searchedCategoryId =
    body.categoryId != null && body.categoryId !== "" ? String(body.categoryId) : "";

  if (!foo) {
    sendJson(res, 400, { ok: false, error: "Falta token reCAPTCHA (foo)" });
    return;
  }
  if (!id && !agreementName) {
    sendJson(res, 400, { ok: false, error: "Indique id o nombre del convenio" });
    return;
  }

  const upstream = await postMpaForm("/MPA_WebSite/ServicePayments/StartPayment", {
    id,
    searchedCategoryId,
    searchedAgreementName: agreementName,
    foo,
  });

  if (!upstream.ok || upstream.blocked) {
    sendJson(res, 502, {
      ok: false,
      blocked: true,
      error: "No se pudo abrir el convenio en mipagoamigo.",
    });
    return;
  }

  const profile = parseStartPaymentHtml(upstream.html);
  if (!profile.name || !profile.refs.length) {
    sendJson(res, 502, {
      ok: false,
      error: "Respuesta del portal sin datos de convenio",
      rawLength: upstream.html.length,
    });
    return;
  }

  sendJson(res, 200, {
    ok: true,
    source: "mpa",
    profile: {
      id: id ? Number(id) : null,
      ...profile,
    },
  });
}

async function startProduct(body, res) {
  const foo = String(body.foo ?? "");
  const number = String(body.number ?? "").replace(/\D/g, "");
  if (!foo) {
    sendJson(res, 400, { ok: false, error: "Falta token reCAPTCHA (foo)" });
    return;
  }
  if (!number) {
    sendJson(res, 400, { ok: false, error: "Número de producto inválido" });
    return;
  }

  const upstream = await postMpaForm("/MPA_WebSite/OwnProducts/StartPayment", {
    number,
    foo,
  });

  if (!upstream.ok || upstream.blocked) {
    sendJson(res, 502, {
      ok: false,
      blocked: true,
      error: "No se pudo consultar el producto en mipagoamigo.",
    });
    return;
  }

  const profile = parseStartPaymentHtml(upstream.html);
  sendJson(res, 200, {
    ok: true,
    source: "mpa",
    profile: profile.name ? profile : null,
    htmlLength: upstream.html.length,
  });
}