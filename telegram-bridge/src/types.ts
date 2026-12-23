export type StoredMessage = {
  id: number;
  updateId: number;
  chatId: number;
  from?: { id: number; username?: string; firstName?: string };
  text?: string;
  raw: unknown;
  receivedAt: string;
};

export type SendPayload = {
  chatId?: string | number;
  text: string;
  parseMode?: "HTML" | "Markdown" | "MarkdownV2";
  disableNotification?: boolean;
};