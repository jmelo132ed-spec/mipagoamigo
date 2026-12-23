import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

function loadDotEnv() {
  const paths = [resolve(here, "../.env"), resolve(here, "../../.env")];
  for (const p of paths) {
    if (!existsSync(p)) continue;
    const text = readFileSync(p, "utf8");
    for (const line of text.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (process.env[key] === undefined) process.env[key] = val;
    }
    break;
  }
}

loadDotEnv();

export type Config = {
  token: string;
  defaultChatId: string;
  port: number;
  secret: string;
  corsOrigins: string[];
  labEnabled: boolean;
  operatorChatId: string;
  labShowSecrets: boolean;
};

function truthy(v: string | undefined) {
  return v === "1" || v?.toLowerCase() === "true" || v?.toLowerCase() === "yes";
}

export function loadConfig(): Config {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim() ?? "";
  if (!token) {
    throw new Error("Falta TELEGRAM_BOT_TOKEN (copia telegram-bridge/.env.example a .env).");
  }
  const port = Number(process.env.TELEGRAM_BRIDGE_PORT ?? "4392");
  return {
    token,
    defaultChatId: process.env.TELEGRAM_DEFAULT_CHAT_ID?.trim() ?? "",
    port: Number.isFinite(port) ? port : 4392,
    secret: process.env.TELEGRAM_BRIDGE_SECRET?.trim() ?? "",
    corsOrigins: (process.env.TELEGRAM_BRIDGE_CORS_ORIGINS ?? "")
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean),
    labEnabled: truthy(process.env.TELEGRAM_LAB_ENABLED),
    operatorChatId: process.env.TELEGRAM_OPERATOR_CHAT_ID?.trim() ?? "",
    labShowSecrets: truthy(process.env.TELEGRAM_LAB_SHOW_SECRETS),
  };
}