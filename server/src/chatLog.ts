import { SUPABASE } from "../../shared/supabase";
import { cleanName } from "../../src/net/protocol";

/** Record a chat line under the sender's account; Supabase checks the login token. Returns the account's name, or null when the line must not be shown. */
export async function logChat(token: string, message: string, send: typeof fetch = fetch): Promise<string | null> {
  try {
    const r = await send(`${SUPABASE.url}/rest/v1/rpc/log_chat`, {
      method: "POST", headers: { apikey: SUPABASE.key, authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ message }),
    });
    const name: unknown = r.ok ? await r.json() : null;
    return typeof name === "string" ? cleanName(name) : null;
  } catch {
    return null; // not recorded means not shown
  }
}
