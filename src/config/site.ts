/** Valores inyectados en build (Render: Environment → disponibles en npm run build). */
export const siteConfig = {
  siteUrl: import.meta.env.PUBLIC_SITE_URL ?? "",
  useMock: (import.meta.env.PUBLIC_USE_MOCK ?? "true") !== "false",
  apiUrl: import.meta.env.PUBLIC_API_URL ?? "",
  labMode: import.meta.env.PUBLIC_LAB_MODE === "true",
};