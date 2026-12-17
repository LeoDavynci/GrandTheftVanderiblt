import { CONFIG } from "./config";

/** The login token goes only to our own relay (or a local one in development): a shared ?mp= link must not be able to collect it. */
export function mayReceiveToken(url: string, dev: boolean): boolean {
  if (url === CONFIG.net.url) return true;
  if (!dev) return false;
  try { const host = new URL(url).hostname; return host === "localhost" || host === "127.0.0.1"; } catch { return false; }
}
