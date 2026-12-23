import { siteConfig } from "../config/site";
import agreementNames from "../data/agreementNames.json";
import agreementsCatalog from "../data/agreementsCatalog.json";
import { categories, type Category } from "../data/mockData";
import { liveSearchAgreements } from "./mpaLive";

type CatalogRow = {
  id: number;
  name: string;
  categoryId: number;
  categoryName: string;
  city: string;
};

export type { SearchHit, SearchPage } from "../types/agreements";
import type { SearchHit, SearchPage } from "../types/agreements";

const PAGE_SIZE = 10;
const names = agreementNames as string[];
const catalog: SearchHit[] = (agreementsCatalog as CatalogRow[]).map((item) => ({
  id: item.id,
  name: decode(item.name),
  categoryId: item.categoryId,
  categoryName: decode(item.categoryName),
  city: decode(item.city),
}));

const catalogByName = new Map(catalog.map((item) => [normalize(item.name), item]));

for (const item of [
  {
    id: 17638,
    name: "EDIFICIO MARIA CLARA PH",
    categoryId: 7,
    categoryName: "CONJUNTOS RESIDENCIALES",
    city: "BOGOTA",
  },
  {
    id: 285,
    name: "LA PRADERA CLUB RESIDENCIAL PH",
    categoryId: 7,
    categoryName: "CONJUNTOS RESIDENCIALES",
    city: "BOGOTA",
  },
] satisfies SearchHit[]) {
  if (!catalogByName.has(normalize(item.name))) catalogByName.set(normalize(item.name), item);
}

function decode(value: string) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

export function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function inferCategory(name: string): { categoryId: number; categoryName: string } | null {
  const n = normalize(name);
  if (
    /\b(edificio|conjunto|condominio|urbanizacion|agrup|admon|administ|propiedad horizontal)\b/.test(n) ||
    n.endsWith(" ph") ||
    n.includes(" ph ") ||
    n.endsWith(" p.h") ||
    n.endsWith(" p.h.")
  ) {
    return { categoryId: 7, categoryName: "CONJUNTOS RESIDENCIALES" };
  }
  if (/\b(colegio|universidad|instituto|escuela|jardin|kinder|pension)\b/.test(n)) {
    return { categoryId: 8, categoryName: "ENTIDADES EDUCATIVAS" };
  }
  if (/\b(inmobiliaria|arrendamiento|bienes raices)\b/.test(n)) {
    return { categoryId: 5, categoryName: "INMOBILIARIAS" };
  }
  if (/\b(notaria)\b/.test(n)) {
    return { categoryId: 13, categoryName: "NOTARIAS" };
  }
  if (/\b(eps|salud|clinica|hospital|ips)\b/.test(n)) {
    return { categoryId: 4, categoryName: "SALUD" };
  }
  if (/\b(seguro|fiducia|soat)\b/.test(n)) {
    return { categoryId: 14, categoryName: "SEGUROS Y FIDUCIARIA" };
  }
  if (/\b(acueducto|energia|gas|aseo|alcantarillado|esp)\b/.test(n)) {
    return { categoryId: 1, categoryName: "SERVICIOS PUBLICOS" };
  }
  if (/\b(impuesto|predial|hacienda|dian|runt|transito)\b/.test(n)) {
    return { categoryId: 6, categoryName: "IMPUESTOS Y PAGOS OFICIALES" };
  }
  if (/\b(claro|movistar|tigo|etb|directv|wom|internet|television|celular)\b/.test(n)) {
    return { categoryId: 2, categoryName: "CELULARES, INTERNET Y TELEVISION" };
  }
  if (/\b(constructora|proyecto)\b/.test(n)) {
    return { categoryId: 11, categoryName: "CONSTRUCTORAS" };
  }
  if (/\b(viaje|turismo|hotel)\b/.test(n)) {
    return { categoryId: 12, categoryName: "VIAJES Y TURISMO" };
  }
  if (/\b(transporte|terminal|sitp)\b/.test(n)) {
    return { categoryId: 9, categoryName: "TRANSPORTE PUBLICO Y DE CARGA" };
  }
  if (/\b(fundacion|gremio|asociacion|cooperativa|fondo)\b/.test(n)) {
    return { categoryId: 10, categoryName: "GREMIOS Y FUNDACIONES" };
  }
  return null;
}

function toHit(name: string): SearchHit {
  const extra = catalogByName.get(normalize(name));
  if (extra) return extra;
  const inferred = inferCategory(name);
  return {
    id: null,
    name,
    categoryId: inferred?.categoryId ?? 15,
    categoryName: inferred?.categoryName ?? "OTROS",
    city: "",
  };
}

export async function getCategories(): Promise<Category[]> {
  return categories;
}

async function searchAgreementsMock(
  name: string,
  categoryId?: number | null,
  page = 1,
): Promise<SearchPage> {
  const query = name.trim();
  const needle = normalize(query);
  let hits: SearchHit[] = [];

  if (needle) {
    hits = names.filter((item) => normalize(item).includes(needle)).map(toHit);
    if (categoryId) {
      hits = hits.filter((item) => item.categoryId === categoryId);
    }
  } else if (categoryId) {
    hits = catalog.filter((item) => item.categoryId === categoryId);
  }

  hits.sort((a, b) => a.name.localeCompare(b.name, "es"));

  const pageCount = Math.max(1, Math.ceil(hits.length / PAGE_SIZE) || 1);
  const safePage = Math.min(Math.max(page, 1), pageCount);

  return {
    items: hits.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    total: hits.length,
    page: safePage,
    pageCount: hits.length === 0 ? 0 : pageCount,
    query,
    categoryId: categoryId ?? null,
  };
}

export async function searchAgreements(
  name: string,
  categoryId?: number | null,
  page = 1,
): Promise<SearchPage> {
  if (!siteConfig.useMock) {
    try {
      const live = await liveSearchAgreements(name, categoryId);
      if (live && live.items.length > 0) {
        const pageCount = Math.max(1, live.pageCount || 1);
        const safePage = Math.min(Math.max(page, 1), pageCount);
        const items =
          live.items.length <= 10
            ? live.items
            : live.items.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
        return {
          ...live,
          items,
          page: safePage,
          pageCount: live.items.length > 10 ? Math.ceil(live.items.length / PAGE_SIZE) : pageCount,
          total: live.items.length,
        };
      }
    } catch {
      /* fallback local */
    }
  }
  return searchAgreementsMock(name, categoryId, page);
}

export async function suggestAgreements(name: string, limit = 100): Promise<string[]> {
  const needle = normalize(name);
  if (!needle) return [];
  const matches: string[] = [];
  for (const item of names) {
    if (normalize(item).includes(needle)) {
      matches.push(item);
      if (matches.length >= limit) break;
    }
  }
  return matches;
}

export async function getAgreement(id: number): Promise<SearchHit | undefined> {
  return catalog.find((item) => item.id === id);
}
