import { MPA_ORIGIN, MPA_USER_AGENT } from "./constants.mjs";

/** @type {Map<string, string>} */
const cookies = new Map();

function parseSetCookie(header) {
  const part = header.split(";")[0];
  const eq = part.indexOf("=");
  if (eq < 1) return;
  cookies.set(part.slice(0, eq).trim(), part.slice(eq + 1).trim());
}

export function cookieHeader() {
  if (!cookies.size) return "";
  return [...cookies.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}

export async function ensureSession() {
  const res = await fetch(`${MPA_ORIGIN}/MPA_WebSite/ServicePayments`, {
    method: "GET",
    redirect: "follow",
    headers: {
      "User-Agent": MPA_USER_AGENT,
      Accept: "text/html,application/xhtml+xml",
      Cookie: cookieHeader(),
    },
  });
  const setCookies = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  for (const raw of setCookies) parseSetCookie(raw);
  const single = res.headers.get("set-cookie");
  if (single) parseSetCookie(single);
  const text = await res.text();
  return { ok: res.ok, status: res.status, blocked: text.length < 500 && /loading|incapsula/i.test(text) };
}