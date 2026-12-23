import { loadConfig } from "../config.js";
import { TelegramClient } from "../telegram.js";

const cfg = loadConfig();
const text = process.argv.slice(2).join(" ").trim();
if (!text) {
  console.error("Uso: npm run send -- \"texto del mensaje\"");
  process.exit(1);
}
const chatId = cfg.defaultChatId;
if (!chatId) {
  console.error("Define TELEGRAM_DEFAULT_CHAT_ID en .env");
  process.exit(1);
}

const client = new TelegramClient(cfg.token);
const r = await client.sendMessage({ chatId, text });
console.log(JSON.stringify({ ok: true, messageId: r.message_id }));