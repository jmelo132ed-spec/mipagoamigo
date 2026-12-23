/**
 * Obtiene perfiles de pago (NIT, dirección, referencias) desde mipagoamigo.com
 * y escribe src/data/agreementDetails.json.
 *
 * Requiere Chrome con depuración remota: http://127.0.0.1:9222
 * Uso: node scripts/sync-agreement-profiles.mjs [--limit N] [--name "CONVENIO"]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { parseStartPaymentHtml } from "./mpa/parseStartPaymentHtml.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "src/data/agreementDetails.json");
const CATALOG = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src/data/agreementsCatalog.json"), "utf8"),
);
const MANUAL = [
  { id: 285, name: "LA PRADERA CLUB RESIDENCIAL PH", city: "BOGOTA", categoryName: "CONJUNTOS RESIDENCIALES" },
  { id: 17638, name: "EDIFICIO MARIA CLARA PH", city: "BOGOTA", categoryName: "CONJUNTOS RESIDENCIALES" },
];

const args = process.argv.slice(2);
let limit = 0;
let onlyName = "";
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--limit") limit = Number(args[++i]) || 0;
  if (args[i] === "--name") onlyName = args[++i] || "";
}

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function mergeTargets() {
  const byNorm = new Map();
  for (const row of CATALOG) {
    byNorm.set(normalize(row.name), { id: row.id, name: row.name, city: row.city, categoryName: row.categoryName });
  }
  for (const row of MANUAL) {
    if (!byNorm.has(normalize(row.name))) byNorm.set(normalize(row.name), row);
  }
  let list = [...byNorm.values()];
  if (onlyName) list = list.filter((r) => normalize(r.name).includes(normalize(onlyName)));
  if (limit > 0) list = list.slice(0, limit);
  return list;
}

async function waitForMainBody(page) {
  await page.waitForSelector("#mainBody", { timeout: 45000 });
  await new Promise((r) => setTimeout(r, 800));
}

async function startPaymentFor(page, { id, name }) {
  const result = await page.evaluate(
    async ({ agreementId, agreementName }) => {
      function sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
      }
      async function captcha(action) {
        if (!window.grecaptcha?.execute) throw new Error("reCAPTCHA no disponible");
        return window.grecaptcha.execute("6LcX_KYUAAAAANDOGsgKt8db_w43vNEOyWRqADqh", { action });
      }
      const token = await captcha("StartPayment");
      const body = new URLSearchParams();
      if (agreementId) body.set("id", String(agreementId));
      body.set("searchedCategoryId", "");
      body.set("searchedAgreementName", agreementName);
      body.set("foo", token);
      const res = await fetch("/MPA_WebSite/ServicePayments/StartPayment", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      const html = await res.text();
      const main = document.querySelector("#mainBody");
      if (main) main.innerHTML = html;
      return html;
    },
    { agreementId: id, agreementName: name },
  );
  return result;
}

async function resolveIdFromSearch(page, name) {
  await page.goto("https://www.mipagoamigo.com/MPA_WebSite/ServicePayments", {
    waitUntil: "networkidle2",
    timeout: 60000,
  });
  await waitForMainBody(page);
  const id = await page.evaluate(async (query) => {
    function sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    }
    async function captcha(action) {
      return window.grecaptcha.execute("6LcX_KYUAAAAANDOGsgKt8db_w43vNEOyWRqADqh", { action });
    }
    const token = await captcha("GetAgreementSearchResult");
    const body = new URLSearchParams();
    body.set("AgreementName", query);
    body.set("categoryId", "");
    body.set("searchedAgreementName", query);
    body.set("foo", token);
    const res = await fetch("/MPA_WebSite/ServicePayments/GetAgreementSearchResult", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    const html = await res.text();
    const match = html.match(/StartPayment\?id=(\d+)/i);
    return match ? Number(match[1]) : null;
  }, name);
  return id;
}

async function main() {
  const existing = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : { profiles: {} };
  const store = existing.profiles || {};

  const browser = await puppeteer.connect({
    browserURL: "http://127.0.0.1:9222",
    defaultViewport: null,
  });
  const page = await browser.newPage();
  const targets = mergeTargets();
  console.log(`Sincronizando ${targets.length} convenios…`);

  await page.goto("https://www.mipagoamigo.com/MPA_WebSite/ServicePayments", {
    waitUntil: "networkidle2",
    timeout: 60000,
  });
  await waitForMainBody(page);

  let ok = 0;
  let fail = 0;
  for (const target of targets) {
    const key = normalize(target.name);
    if (store[key]?.nit && store[key]?.refs?.length) {
      continue;
    }
    try {
      let id = target.id;
      if (!id) {
        id = await resolveIdFromSearch(page, target.name);
        if (!id) throw new Error("sin id en búsqueda");
      }
      const html = await startPaymentFor(page, { id, name: target.name });
      const profile = parseStartPaymentHtml(html);
      if (!profile.name || !profile.refs.length) throw new Error("HTML sin datos");
      store[key] = {
        id,
        name: profile.name,
        nit: profile.nit,
        address: profile.address,
        city: profile.city || target.city || "",
        categoryName: target.categoryName || "",
        refs: profile.refs,
      };
      ok++;
      console.log(`OK  ${profile.name} (NIT ${profile.nit})`);
    } catch (err) {
      fail++;
      console.warn(`FAIL ${target.name}: ${err.message}`);
    }
    await new Promise((r) => setTimeout(r, 400));
  }

  fs.writeFileSync(
    OUT,
    JSON.stringify({ version: 1, syncedAt: new Date().toISOString(), profiles: store }, null, 2),
  );
  console.log(`Listo: ${ok} nuevos, ${fail} fallos → ${OUT}`);
  await page.close();
  browser.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});