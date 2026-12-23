import type { AgreementProfile } from "../data/payment";
import { mpaRecaptcha } from "./recaptcha";
import type { SearchHit, SearchPage } from "../types/agreements";

type ApiOk<T> = { ok: true; source?: string } & T;
type ApiFail = { ok: false; error?: string; blocked?: boolean };

async function postJson<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json()) as T;
  return data;
}

export async function liveSearchAgreements(
  name: string,
  categoryId?: number | null,
): Promise<SearchPage | null> {
  const foo = await mpaRecaptcha("GetAgreementSearchResult");
  const data = await postJson<ApiOk<SearchPage> | ApiFail>("/api/mpa/agreements/search", {
    name,
    categoryId: categoryId ?? "",
    foo,
  });
  if (!data.ok) return null;
  return {
    items: data.items as SearchHit[],
    total: data.total,
    page: data.page,
    pageCount: data.pageCount,
    query: data.query,
    categoryId: data.categoryId,
  };
}

export async function liveStartAgreement(input: {
  id?: number | null;
  name: string;
  categoryId?: number | null;
}): Promise<AgreementProfile | null> {
  const foo = await mpaRecaptcha("StartPayment");
  const data = await postJson<ApiOk<{ profile: AgreementProfile }> | ApiFail>(
    "/api/mpa/agreements/start",
    {
      id: input.id ?? "",
      name: input.name,
      categoryId: input.categoryId ?? "",
      foo,
    },
  );
  if (!data.ok || !("profile" in data) || !data.profile) return null;
  return data.profile;
}

export async function liveStartProduct(number: string): Promise<AgreementProfile | null> {
  const foo = await mpaRecaptcha("StartPayment");
  const data = await postJson<ApiOk<{ profile: AgreementProfile | null }> | ApiFail>(
    "/api/mpa/products/start",
    { number, foo },
  );
  if (!data.ok || !("profile" in data) || !data.profile) return null;
  return data.profile;
}