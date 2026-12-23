interface ImportMetaEnv {
  readonly PUBLIC_SITE_URL?: string;
  readonly PUBLIC_USE_MOCK?: string;
  readonly PUBLIC_RECAPTCHA_SITE_KEY?: string;
  readonly PUBLIC_API_URL?: string;
  readonly PUBLIC_LAB_MODE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  mpaShowLoader: () => void;
  mpaHideLoader: () => void;
  mpaWithLoader: (work?: () => void | Promise<void>, delayMs?: number) => Promise<void>;
  mpaNavigate: (href: string, delayMs?: number) => void;
}
