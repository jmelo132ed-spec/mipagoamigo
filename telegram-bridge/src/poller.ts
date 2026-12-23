import type { TelegramClient, TelegramUpdate } from "./telegram.js";
import type { Inbox } from "./inbox.js";

export type PollerHandlers = {
  onDefaultChat?: (chatId: number) => void;
  onUpdate?: (update: TelegramUpdate) => void | Promise<void>;
};

export function startPoller(client: TelegramClient, inbox: Inbox, handlers: PollerHandlers = {}) {
  let running = true;
  let offset = inbox.lastOffset;

  const loop = async () => {
    while (running) {
      try {
        const updates = await client.getUpdates({ offset, timeout: 25 });
        for (const u of updates) {
          offset = u.update_id + 1;
          inbox.setOffset(offset);
          await handlers.onUpdate?.(u);
          const msg = u.message;
          if (!msg) continue;
          handlers.onDefaultChat?.(msg.chat.id);
          inbox.push({
            id: msg.message_id,
            updateId: u.update_id,
            chatId: msg.chat.id,
            from: msg.from
              ? {
                  id: msg.from.id,
                  username: msg.from.username,
                  firstName: msg.from.first_name,
                }
              : undefined,
            text: msg.text,
            raw: u,
            receivedAt: new Date().toISOString(),
          });
        }
      } catch (err) {
        console.error("[telegram-bridge] poll error:", err);
        await sleep(3000);
      }
    }
  };

  void loop();
  return () => {
    running = false;
  };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}