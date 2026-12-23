const API = "https://api.telegram.org";

export class TelegramClient {
  constructor(private readonly token: string) {}

  private async call<T>(method: string, body?: Record<string, unknown>): Promise<T> {
    const res = await fetch(`${API}/bot${this.token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = (await res.json()) as { ok: boolean; description?: string; result?: T };
    if (!json.ok) {
      throw new Error(json.description ?? `Telegram ${method} failed (${res.status})`);
    }
    return json.result as T;
  }

  sendMessage(opts: {
    chatId: string | number;
    text: string;
    parseMode?: string;
    disableNotification?: boolean;
  }) {
    return this.call<{ message_id: number }>("sendMessage", {
      chat_id: opts.chatId,
      text: opts.text,
      parse_mode: opts.parseMode,
      disable_notification: opts.disableNotification,
    });
  }

  getUpdates(opts: { offset?: number; timeout?: number; allowedUpdates?: string[] }) {
    return this.call<
      Array<{
        update_id: number;
        message?: {
          message_id: number;
          chat: { id: number; type: string };
          from?: { id: number; username?: string; first_name?: string };
          text?: string;
          date: number;
        };
      }>
    >("getUpdates", {
      offset: opts.offset,
      timeout: opts.timeout ?? 0,
      allowed_updates: opts.allowedUpdates ?? ["message"],
    });
  }

  deleteWebhook() {
    return this.call<boolean>("deleteWebhook", { drop_pending_updates: false });
  }

  async getMe() {
    return this.call<{ id: number; username?: string; first_name: string }>("getMe");
  }
}