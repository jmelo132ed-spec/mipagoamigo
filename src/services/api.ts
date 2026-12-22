import { agreements, categories, type Agreement, type Category } from "../data/mockData";

const USE_MOCK = import.meta.env.PUBLIC_USE_MOCK !== "false";
const API_URL = import.meta.env.PUBLIC_API_URL ?? "";

export function isMockEnabled() {
  return USE_MOCK || !API_URL;
}

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function searchMock(name: string, categoryId?: number | null): Agreement[] {
  const query = normalize(name);
  return agreements.filter((item) => {
    const matchesName = !query || normalize(item.name).includes(query);
    const matchesCategory = !categoryId || item.categoryId === categoryId;
    return matchesName && matchesCategory;
  });
}

export async function getCategories(): Promise<Category[]> {
  if (isMockEnabled()) {
    return categories;
  }

  const response = await fetch(`${API_URL}/categories`);
  if (!response.ok) {
    throw new Error("No se pudieron cargar las categorías");
  }
  return response.json();
}

export async function searchAgreements(
  name: string,
  categoryId?: number | null,
): Promise<Agreement[]> {
  if (isMockEnabled()) {
    await new Promise((resolve) => setTimeout(resolve, 220));
    return searchMock(name, categoryId);
  }

  const params = new URLSearchParams();
  if (name) params.set("name", name);
  if (categoryId) params.set("categoryId", String(categoryId));

  const response = await fetch(`${API_URL}/agreements?${params.toString()}`);
  if (!response.ok) {
    throw new Error("No se pudo consultar los convenios");
  }
  return response.json();
}

export async function getAgreement(id: number): Promise<Agreement | undefined> {
  if (isMockEnabled()) {
    return agreements.find((item) => item.id === id);
  }

  const response = await fetch(`${API_URL}/agreements/${id}`);
  if (!response.ok) return undefined;
  return response.json();
}

export async function suggestAgreements(name: string, limit = 8): Promise<Agreement[]> {
  const results = await searchAgreements(name);
  return results.slice(0, limit);
}
