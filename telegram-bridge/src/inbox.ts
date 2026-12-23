import type { StoredMessage } from "./types.js";

const MAX = 500;

export class Inbox {
  private messages: StoredMessage[] = [];
  private offset = 0;

  get lastOffset() {
    return this.offset;
  }

  setOffset(n: number) {
    if (n > this.offset) this.offset = n;
  }

  push(msg: StoredMessage) {
    this.messages.push(msg);
    if (this.messages.length > MAX) {
      this.messages.splice(0, this.messages.length - MAX);
    }
  }

  list(opts: { sinceId?: number; limit?: number; chatId?: number }) {
    let list = this.messages;
    if (opts.chatId !== undefined) {
      list = list.filter((m) => m.chatId === opts.chatId);
    }
    if (opts.sinceId !== undefined) {
      const since = opts.sinceId;
      list = list.filter((m) => m.id > since);
    }
    const limit = Math.min(opts.limit ?? 50, 100);
    return list.slice(-limit);
  }

  latest() {
    return this.messages.at(-1) ?? null;
  }
}