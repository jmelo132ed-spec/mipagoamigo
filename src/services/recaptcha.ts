import { siteConfig } from "../config/site";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

export function mpaRecaptcha(action: string): Promise<string> {
  const siteKey = siteConfig.recaptchaSiteKey;
  return new Promise((resolve, reject) => {
    const run = () => {
      window
        .grecaptcha!.execute(siteKey, { action })
        .then(resolve)
        .catch((err) => reject(err instanceof Error ? err : new Error(String(err))));
    };
    if (window.grecaptcha?.ready) {
      window.grecaptcha.ready(run);
      return;
    }
    reject(new Error("reCAPTCHA no está cargado. Compruebe PUBLIC_USE_MOCK o la red."));
  });
}