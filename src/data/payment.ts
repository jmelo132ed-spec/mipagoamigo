import paymentProfiles from "./paymentProfiles.json";

export type CollectionType = "REC" | "BCS";

export type AgreementRef = {
  name: string;
  maxlength: number;
  collectionType: CollectionType;
};

export type AgreementProfile = {
  name: string;
  nit: string;
  address: string;
  city: string;
  refs: AgreementRef[];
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

function normalizeName(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

const profilesByName = new Map(
  (paymentProfiles as AgreementProfile[]).map((item) => [normalizeName(item.name), item]),
);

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

function inferProfile(name: string, city: string): AgreementProfile {
  if (isResidential(name)) {
    return {
      name,
      nit: "",
      address: "",
      city,
      refs: [{ name: "No Apto con Dig Chequeo", maxlength: 24, collectionType: "REC" }],
    };
  }
  if (/\b(colegio|universidad|instituto|escuela|jardin|kinder)\b/.test(normalizeName(name))) {
    return {
      name,
      nit: "",
      address: "",
      city,
      refs: [{ name: "Código del estudiante", maxlength: 24, collectionType: "BCS" }],
    };
  }
  if (/\bnotaria\b/.test(normalizeName(name))) {
    return {
      name,
      nit: "",
      address: "",
      city,
      refs: [{ name: "NUMERO DE IDENTIFICACION", maxlength: 24, collectionType: "REC" }],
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

export function getPaymentProfile(name: string, city = ""): AgreementProfile {
  const known = profilesByName.get(normalizeName(name));
  if (known) {
    return {
      ...known,
      city: known.city || city,
    };
  }
  return inferProfile(name, city);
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
