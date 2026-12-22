export type ReferenceField = {
  id: string;
  label: string;
  confirmLabel: string;
  placeholder?: string;
  maxlength?: number;
  value?: string;
  readonly?: boolean;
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
