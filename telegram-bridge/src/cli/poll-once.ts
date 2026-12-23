import { loadConfig } from "../config.js";
import { TelegramClient } from "../telegram.js";

const cfg = loadConfig();
const client = new TelegramClient(cfg.token);
await client.deleteWebhook();
const updates = await client.getUpdates({ timeout: 0 });
console.log(JSON.stringify({ count: updates.length, updates }, null, 2));