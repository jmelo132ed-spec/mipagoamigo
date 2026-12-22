import agreementNames from "../data/agreementNames.json";
import agreementsCatalog from "../data/agreementsCatalog.json";
import { categories, type Category } from "../data/mockData";

type CatalogRow = {
  id: number;
  name: string;
  categoryId: number;
  categoryName: string;
  city: string;
};

export type SearchHit = {
  id: number | null;
  name: string;
  categoryId: number | null;
  categoryName: string;
  city: string;
};

export type SearchPage = {
  items: SearchHit[];
  total: number;
  page: number;
  pageCount: number;
  query: string;
  categoryId: number | null;
};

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

function toHit(name: string): SearchHit {
  const extra = catalogByName.get(normalize(name));
  if (extra) return extra;
  return {
    id: null,
    name,
    categoryId: null,
    categoryName: "",
    city: "",
  };
}

export async function getCategories(): Promise<Category[]> {
  return categories;
}

export async function searchAgreements(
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
