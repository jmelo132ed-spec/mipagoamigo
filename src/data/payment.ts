import agreementDetails from "./agreementDetails.json";
import paymentProfiles from "./paymentProfiles.json";

export type CollectionType = "REC" | "BCS";

export type AgreementRef = {
  name: string;
  maxlength: number;
  collectionType: CollectionType;
};

export type AgreementProfile = {
  id?: number | null;
  name: string;
  nit: string;
  address: string;
  city: string;
  categoryName?: string;
  refs: AgreementRef[];
};

export type PaymentProfileMeta = {
  id?: number | null;
  categoryName?: string;
};

export type ReferenceField = {
  id: string;
  label: string;
  confirmLabel: string;
  placeholder?: string;
  maxlength?: number;
  value?: string;
  readonly?: boolean;
  confirm?: boolean;
  collectionType?: CollectionType;
};

export type PayEntity = {
  name: string;
  nit: string;
  address: string;
  city: string;
};

export const cajaSocial: PayEntity = {
  name: "BANCO CAJA SOCIAL",
  nit: "860007660",
  address: "CRA 7 No. 77-65",
  city: "BOGOTA",
};

export const pseBanks = [
  "Bancolombia",
  "Nequi",
  "Banco Davivienda",
  "Daviplata",
  "Banco de Bogotá",
  "BBVA Colombia",
  "Banco de Occidente",
  "Banco Popular",
  "Banco AV Villas",
  "Banco Caja Social",
  "Scotiabank Colpatria",
  "Banco Agrario",
  "Banco Itaú",
  "Banco Falabella",
  "Bancoomeva",
  "Banco Pichincha",
  "Banco Serfinanza",
  "Lulo Bank",
  "RappiPay",
  "Dale!",
  "Movii",
  "Banco GNB Sudameris",
  "Banco Finandina",
  "Citibank",
  "Coopcentral",
];

export function productKind(number: string) {
  const digits = number.replace(/\D/g, "");
  if (digits.length === 16) return "Tarjeta de crédito";
  if (digits.length === 13) return "Crédito";
  if (digits.length === 11) return "Obligación / crédito";
  return "Producto Banco Caja Social";
}

export function isValidProductNumber(number: string) {
  const digits = number.replace(/\D/g, "");
  return digits.length === 11 || digits.length === 13 || digits.length === 16;
}

export function formatCop(value: number) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 2,
  }).format(value);
}

export function normalizeName(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\bP\s*\.?\s*H\.?\b/g, " ph")
    .replace(/\s+/g, " ")
    .trim();
}

type StoredProfile = AgreementProfile & { categoryName?: string };

const detailProfiles = (agreementDetails as { profiles: Record<string, StoredProfile> }).profiles ?? {};

const profilesByName = new Map<string, StoredProfile>();
const profilesById = new Map<number, StoredProfile>();

function registerProfile(item: StoredProfile) {
  profilesByName.set(normalizeName(item.name), item);
  if (item.id != null) profilesById.set(Number(item.id), item);
}

for (const item of paymentProfiles as StoredProfile[]) registerProfile(item);
for (const item of Object.values(detailProfiles)) registerProfile(item);

function isResidential(name: string) {
  const n = normalizeName(name);
  return (
    /\b(edificio|conjunto|condominio|urbanizacion|apartamento|apartamentos|agrup|admon|administ|propiedad horizontal)\b/.test(
      n,
    ) ||
    n.endsWith(" ph") ||
    n.includes(" ph ") ||
    n.endsWith(" p.h") ||
    n.endsWith(" p.h.")
  );
}

function residentialRefLabel(name: string, categoryName?: string) {
  const n = normalizeName(name);
  if (/\bclub\b/.test(n) || /\btorre\b/.test(n)) return "TORRE Y APTO";
  if (/\blocal\b|\boficina\b|\bcomercial\b/.test(n)) return "No de Local Comercial u Oficina mas Dv";
  if (categoryName?.toUpperCase().includes("CONJUNTOS RESIDENCIALES")) return "TORRE Y APTO";
  return "No Apto con Dig Chequeo";
}

function inferProfile(name: string, city: string, categoryName = ""): AgreementProfile {
  const cat = categoryName.toUpperCase();
  if (isResidential(name) || cat.includes("CONJUNTOS RESIDENCIALES") || cat.includes("ADMINISTRACION DE PROPIEDAD")) {
    return {
      name,
      nit: "",
      address: "",
      city,
      refs: [{ name: residentialRefLabel(name, categoryName), maxlength: 24, collectionType: "REC" }],
    };
  }
  if (/\b(colegio|universidad|instituto|escuela|jardin|kinder)\b/.test(normalizeName(name)) || cat.includes("EDUCATIV")) {
    return {
      name,
      nit: "",
      address: "",
      city,
      refs: [{ name: "Código del estudiante", maxlength: 24, collectionType: "BCS" }],
    };
  }
  if (/\bnotaria\b/.test(normalizeName(name)) || cat.includes("NOTARIA")) {
    return {
      name,
      nit: "",
      address: "",
      city,
      refs: [{ name: "NUMERO DE IDENTIFICACION", maxlength: 24, collectionType: "REC" }],
    };
  }
  if (cat.includes("SERVICIOS PUBLICOS")) {
    return {
      name,
      nit: "",
      address: "",
      city,
      refs: [{ name: "NUMERO DE FACTURA", maxlength: 24, collectionType: "BCS" }],
    };
  }
  if (cat.includes("SEGUROS")) {
    return {
      name,
      nit: "",
      address: "",
      city,
      refs: [{ name: "Numero de Identificacion", maxlength: 24, collectionType: "REC" }],
    };
  }
  return {
    name,
    nit: "",
    address: "",
    city,
    refs: [{ name: "Referencia de pago", maxlength: 24, collectionType: "REC" }],
  };
}

function lookupKnown(name: string, meta?: PaymentProfileMeta): StoredProfile | undefined {
  if (meta?.id != null) {
    const byId = profilesById.get(Number(meta.id));
    if (byId) return byId;
  }
  const direct = profilesByName.get(normalizeName(name));
  if (direct) return direct;
  const compact = name.replace(/\s+/g, " ");
  return profilesByName.get(normalizeName(compact));
}

export function getPaymentProfile(
  name: string,
  city = "",
  meta?: PaymentProfileMeta,
): AgreementProfile {
  const known = lookupKnown(name, meta);
  if (known) {
    return {
      ...known,
      city: known.city || city,
      categoryName: known.categoryName || meta?.categoryName,
    };
  }
  return {
    ...inferProfile(name, city, meta?.categoryName ?? ""),
    id: meta?.id ?? null,
    categoryName: meta?.categoryName,
  };
}

export function profileToReferences(profile: AgreementProfile): ReferenceField[] {
  const bcs = profile.refs[0]?.collectionType === "BCS";
  return profile.refs.map((ref, index) => ({
    id: `ref${index}`,
    label: bcs ? `Ingresar ${ref.name}` : ref.name,
    confirmLabel: `Confirmar ${ref.name}`,
    placeholder: "Ingrese la referencia",
    maxlength: ref.maxlength || 24,
    confirm: !bcs,
    collectionType: ref.collectionType,
  }));
}
