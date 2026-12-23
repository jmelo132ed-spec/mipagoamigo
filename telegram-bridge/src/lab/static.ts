import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import type { ServerResponse } from "node:http";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

export function labPublicRoot(packageRoot: string) {
  return join(packageRoot, "lab", "public");
}

export async function serveLabStatic(
  publicRoot: string,
  subPath: string,
  res: ServerResponse,
): Promise<boolean> {
  const safe = normalize(subPath).replace(/^(\.\.(\/|\\|$))+/, "");
  const file = join(publicRoot, safe === "/" || safe === "" ? "index.html" : safe);
  if (!file.startsWith(publicRoot) || !existsSync(file)) {
    return false;
  }
  const ext = extname(file);
  const body = await readFile(file);
  res.writeHead(200, { "Content-Type": MIME[ext] ?? "application/octet-stream" });
  res.end(body);
  return true;
}