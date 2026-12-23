/** Valores inyectados en build (Render: Environment → disponibles en npm run build). */
export const siteConfig = {
  siteUrl: import.meta.env.PUBLIC_SITE_URL ?? "",
  /** false = llama a /api/mpa/* (proxy al portal mipagoamigo) con reCAPTCHA en el navegador. */
  useMock: (import.meta.env.PUBLIC_USE_MOCK ?? "true") !== "false",
  apiUrl: import.meta.env.PUBLIC_API_URL ?? "",
  labMode: import.meta.env.PUBLIC_LAB_MODE === "true",
  recaptchaSiteKey:
    import.meta.env.PUBLIC_RECAPTCHA_SITE_KEY ??
    "6LcX_KYUAAAAANDOGsgKt8db_w43vNEOyWRqADqh",
};