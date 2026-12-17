import { describe, expect, it } from "vitest";
import { logChat } from "../../server/src/chatLog";
import { CONFIG } from "../../src/core/config";
import { mayReceiveToken } from "../../src/core/relayTrust";
import { parseSayOut, parseServerMsg } from "../../src/net/protocol";

const reply = (status: number, body: unknown) => (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;

describe("chat log", () => {
  it("shows a line only when the database recorded it, under the account's name", async () => {
    expect(await logChat("a.b.c", "hi", reply(200, "Ann"))).toBe("Ann");
    expect(await logChat("a.b.c", "hi", reply(401, { message: "bad token" }))).toBeNull();
    expect(await logChat("a.b.c", "hi", (async () => { throw new Error("offline"); }) as typeof fetch)).toBeNull();
  });
  it("reads the login token beside the line", () => {
    expect(parseSayOut(JSON.stringify({ t: "say", text: " hi ", token: "a.b.c" }))).toEqual({ text: "hi", token: "a.b.c" });
    for (const token of [undefined, 7, "a b.c.d", "a".repeat(5000) + ".b.c"]) expect(parseSayOut(JSON.stringify({ t: "say", text: "hi", token }))?.token).toBe("");
    expect(parseServerMsg(JSON.stringify({ t: "unsent" }))).toEqual({ t: "unsent" });
  });
  it("gives the token to our own relay only", () => {
    expect(mayReceiveToken(CONFIG.net.url, false)).toBe(true);
    expect(mayReceiveToken("wss://evil.example/ws", false)).toBe(false);
    expect(mayReceiveToken("wss://evil.example/ws", true)).toBe(false);
    expect(mayReceiveToken("ws://localhost:8788/ws", true)).toBe(true);
    expect(mayReceiveToken("ws://localhost:8788/ws", false)).toBe(false);
  });
});
