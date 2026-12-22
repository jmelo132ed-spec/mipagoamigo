interface ImportMetaEnv {
  readonly PUBLIC_USE_MOCK?: string;
  readonly PUBLIC_API_URL?: string;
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
