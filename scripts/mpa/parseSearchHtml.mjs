/** @param {string} html */
export function parseAgreementSearchHtml(html) {
  const items = [];
  const rowRe =
    /class="mpa-table-data-row"[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<script/gi;
  let match;
  const chunks = html.split('class="mpa-table-data-row"');
  for (let i = 1; i < chunks.length; i++) {
    const chunk = chunks[i];
    if (/mpa-table-data-th/i.test(chunk.slice(0, 120))) continue;
    const idMatch = chunk.match(/StartPayment\?id=(\d+)/i);
    const nameMatch =
      chunk.match(/agreementNameAnchor[^>]*>([^<]+)</i) ||
      chunk.match(/href="[^"]*StartPayment[^"]*">([^<]+)</i);
    if (!nameMatch) continue;
    const cells = [...chunk.matchAll(/class="mpa-table-data-td"[^>]*>([\s\S]*?)<\/div>/gi)].map(
      (m) => strip(m[1]),
    );
    const name = decode(nameMatch[1].trim());
    const categoryName = cleanLabel(cells[1] || "", "Categoría");
    const city = cleanLabel(cells[2] || "", "Ciudad");
    items.push({
      id: idMatch ? Number(idMatch[1]) : null,
      name,
      categoryName: decode(categoryName),
      city: decode(city),
    });
  }

  const pageLabel = html.match(/Página\s+(\d+)\s+de\s+(\d+)/i);
  const page = pageLabel ? Number(pageLabel[1]) : 1;
  const pageCount = pageLabel ? Number(pageLabel[2]) : items.length ? 1 : 0;

  return {
    items,
    total: items.length,
    page,
    pageCount,
  };
}

function strip(fragment) {
  return decode(fragment.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function cleanLabel(value, label) {
  const text = decode(String(value).trim());
  const re = new RegExp(`^${label}\\s*`, "i");
  return text.replace(re, "").trim();
}

function decode(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}