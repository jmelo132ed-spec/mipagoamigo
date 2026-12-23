import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { loadConfig } from "./config.js";
import { TelegramClient } from "./telegram.js";
import { Inbox } from "./inbox.js";
import { startPoller } from "./poller.js";
import type { SendPayload } from "./types.js";

const cfg = loadConfig();
const client = new TelegramClient(cfg.token);
const inbox = new Inbox();
let resolvedDefaultChat = cfg.defaultChatId;

async function bootstrap() {
  await client.deleteWebhook();
  const me = await client.getMe();
  console.log(`[telegram-bridge] bot @${me.username ?? me.first_name} (id ${me.id})`);

  startPoller(client, inbox, (chatId) => {
    if (!resolvedDefaultChat) {
      resolvedDefaultChat = String(chatId);
      console.log(`[telegram-bridge] chat por defecto: ${resolvedDefaultChat}`);
    }
  });

  const server = createServer((req, res) => {
    void handle(req, res).catch((err) => {
      console.error(err);
      json(res, 500, { ok: false, error: "internal_error" });
    });
  });

  server.listen(cfg.port, "127.0.0.1", () => {
    console.log(`[telegram-bridge] HTTP http://127.0.0.1:${cfg.port}`);
  });
}

async function handle(req: IncomingMessage, res: ServerResponse) {
  const origin = req.headers.origin ?? "";
  if (origin && cfg.corsOrigins.length && cfg.corsOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Bridge-Secret");
  }
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url ?? "/", `http://127.0.0.1:${cfg.port}`);
  const path = url.pathname;

  if (path === "/health" && req.method === "GET") {
    json(res, 200, { ok: true, service: "telegram-bridge" });
    return;
  }

  if (path === "/api/messages" && req.method === "GET") {
    if (!authorize(req, res)) return;
    const sinceId = url.searchParams.get("sinceId");
    const chatId = url.searchParams.get("chatId");
    const limit = url.searchParams.get("limit");
    const list = inbox.list({
      sinceId: sinceId ? Number(sinceId) : undefined,
      chatId: chatId ? Number(chatId) : undefined,
      limit: limit ? Number(limit) : 50,
    });
    json(res, 200, { ok: true, messages: list });
    return;
  }

  if (path === "/api/send" && req.method === "POST") {
    if (!authorize(req, res)) return;
    const body = await readJson<SendPayload>(req);
    if (!body?.text?.trim()) {
      json(res, 400, { ok: false, error: "text_required" });
      return;
    }
    const chatId = body.chatId ?? resolvedDefaultChat;
    if (!chatId) {
      json(res, 400, {
        ok: false,
        error: "chat_id_required",
        hint: "Escribe un mensaje al bot o define TELEGRAM_DEFAULT_CHAT_ID",
      });
      return;
    }
    const result = await client.sendMessage({
      chatId,
      text: body.text.trim(),
      parseMode: body.parseMode,
      disableNotification: body.disableNotification,
    });
    json(res, 200, { ok: true, messageId: result.message_id, chatId });
    return;
  }

  json(res, 404, { ok: false, error: "not_found" });
}

function authorize(req: IncomingMessage, res: ServerResponse) {
  if (!cfg.secret) return true;
  const h = req.headers["x-bridge-secret"];
  const val = Array.isArray(h) ? h[0] : h;
  if (val === cfg.secret) return true;
  json(res, 401, { ok: false, error: "unauthorized" });
  return false;
}

function readJson<T>(req: IncomingMessage): Promise<T | null> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? (JSON.parse(raw) as T) : null);
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

function json(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

bootstrap().catch((e) => {
  console.error(e);
  process.exit(1);
});