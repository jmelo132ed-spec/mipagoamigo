/**
 * Copia paymentProfiles.json a agreementDetails.json (mapa por nombre normalizado).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\bP\s*\.?\s*H\.?\b/g, " ph")
    .replace(/\s+/g, " ")
    .trim();
}

const profiles = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/paymentProfiles.json"), "utf8"));
const detailsPath = path.join(ROOT, "src/data/agreementDetails.json");
const existing = fs.existsSync(detailsPath) ? JSON.parse(fs.readFileSync(detailsPath, "utf8")) : { profiles: {} };
const store = { ...(existing.profiles || {}) };

for (const row of profiles) {
  const key = normalize(row.name);
  store[key] = { ...row, id: row.id ?? null };
}

fs.writeFileSync(
  detailsPath,
  JSON.stringify({ version: 1, syncedAt: new Date().toISOString(), profiles: store }, null, 2),
);
console.log(`Perfiles en agreementDetails: ${Object.keys(store).length}`);