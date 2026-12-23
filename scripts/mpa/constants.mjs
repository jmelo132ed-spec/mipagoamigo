export const MPA_ORIGIN =
  process.env.MPA_UPSTREAM_URL?.replace(/\/$/, "") || "https://www.mipagoamigo.com";

export const MPA_USER_AGENT =
  process.env.MPA_USER_AGENT ||
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export const RECAPTCHA_SITE_KEY =
  process.env.PUBLIC_RECAPTCHA_SITE_KEY || "6LcX_KYUAAAAANDOGsgKt8db_w43vNEOyWRqADqh";