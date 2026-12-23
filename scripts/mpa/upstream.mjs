import { MPA_ORIGIN, MPA_USER_AGENT } from "./constants.mjs";
import { cookieHeader, ensureSession } from "./session.mjs";

/**
 * @param {string} path - e.g. /MPA_WebSite/ServicePayments/GetAgreementSearchResult?Length=15
 * @param {Record<string, string>} fields
 */
export async function postMpaForm(path, fields) {
  const session = await ensureSession();
  if (session.blocked) {
    return { ok: false, status: 403, html: "", blocked: true };
  }

  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(fields)) {
    if (value != null) body.set(key, String(value));
  }

  const res = await fetch(`${MPA_ORIGIN}${path}`, {
    method: "POST",
    redirect: "follow",
    headers: {
      "User-Agent": MPA_USER_AGENT,
      Accept: "text/html,application/xhtml+xml",
      "Content-Type": "application/x-www-form-urlencoded",
      Origin: MPA_ORIGIN,
      Referer: `${MPA_ORIGIN}/MPA_WebSite/ServicePayments`,
      Cookie: cookieHeader(),
    },
    body: body.toString(),
  });

  const html = await res.text();
  const blocked = html.length < 800 && /loading|incapsula|access denied/i.test(html);
  return { ok: res.ok && !blocked, status: res.status, html, blocked };
}