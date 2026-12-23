/**
 * Extrae NIT, dirección, ciudad y referencias de un fragmento HTML de StartPayment.
 */

/** @param {string} html */
export function parseStartPaymentHtml(html) {
  const name =
    matchOne(html, /<h4>\s*<strong>([^<]+)<\/strong>\s*<\/h4>/i) ||
    matchOne(html, /<h4><strong>([^<]+)<\/strong><\/h4>/i);

  const rows = [...html.matchAll(/class="mpa-table-data-row"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/gi)];
  let nit = "";
  let address = "";
  let city = "";
  for (const row of rows) {
    const chunk = row[1];
    if (/mpa-table-data-th/i.test(chunk)) continue;
    const cells = [...chunk.matchAll(/class="mpa-table-data-td"[^>]*>([\s\S]*?)<\/div>/gi)].map((m) =>
      stripTags(m[1]),
    );
    if (cells.length >= 4 && cells[0] && !/nombre del convenio/i.test(cells[0])) {
      nit = cells[1] || nit;
      address = cells[2] || address;
      city = cells[3] || city;
    }
  }

  if (!nit) {
    const tdBlocks = [...html.matchAll(/mpa-table-data-td[\s\S]*?<\/div>\s*<\/div>/gi)].map((m) =>
      stripTags(m[0]),
    );
    for (const block of tdBlocks) {
      if (block.includes("NIT") && /\d/.test(block)) {
        nit = block.replace(/NIT/i, "").trim();
      }
    }
  }

  const refs = [];
  const refNames = [
    ...html.matchAll(/name="References\[\d+\]\.Name"[^>]*value="([^"]+)"/gi),
  ].map((m) => decodeHtml(m[1]));
  const refTypes = [
    ...html.matchAll(
      /name="References\[\d+\]\.CollectionType"[^>]*value="(REC|BCS)"/gi,
    ),
  ].map((m) => m[1]);
  const maxLens = [
    ...html.matchAll(/id="nroRef_\d+"[^>]*maxlength="(\d+)"/gi),
  ].map((m) => Number(m[1]));

  for (let i = 0; i < refNames.length; i++) {
    refs.push({
      name: refNames[i],
      maxlength: maxLens[i] || 24,
      collectionType: refTypes[i] === "BCS" ? "BCS" : "REC",
    });
  }

  if (!refs.length) {
    const label = matchOne(html, /<label for="nroRef_0">([^<]+)</i);
    if (label) {
      const clean = label.replace(/\*.*$/, "").replace(/<[^>]+>/g, "").trim();
      refs.push({ name: clean, maxlength: 24, collectionType: "REC" });
    }
  }

  return {
    name: name ? decodeHtml(name).trim() : "",
    nit: (nit || "").replace(/\s+/g, " ").trim(),
    address: (address || "").replace(/\s+/g, " ").trim(),
    city: (city || "").replace(/\s+/g, " ").trim(),
    refs,
  };
}

function matchOne(text, re) {
  const m = text.match(re);
  return m ? m[1] : "";
}

function stripTags(fragment) {
  return decodeHtml(fragment.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function decodeHtml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}