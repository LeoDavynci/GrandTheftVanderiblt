import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fetchStatus, isFull, npcScale, statusUrl } from "../../src/net/lobby";
import { parseStatus } from "../../src/net/protocol";

const reply = (body: unknown, ok = true) => (async () => ({ ok, json: async () => body })) as unknown as typeof fetch;

describe("lobby", () => {
  it("imports no engine", () => {
    expect(readFileSync("src/net/lobby.ts", "utf8")).not.toMatch(/@babylonjs/);
  });

  it("finds the status endpoint next to the socket address", () => {
    expect(statusUrl("wss://x.workers.dev/ws", "lobby")).toBe("https://x.workers.dev/status?room=lobby");
    expect(statusUrl("ws://localhost:8788/ws", "a b")).toBe("http://localhost:8788/status?room=a%20b");
  });

  it("reads how full the room is and says null when it cannot", async () => {
    expect(await fetchStatus("wss://x/ws", "lobby", reply({ online: 3, max: 16 }))).toEqual({ online: 3, max: 16 });
    expect(await fetchStatus("wss://x/ws", "lobby", reply({ nope: 1 }))).toBeNull();
    expect(await fetchStatus("wss://x/ws", "lobby", reply({ online: 1, max: 16 }, false))).toBeNull();
    expect(await fetchStatus("wss://x/ws", "lobby", (async () => { throw new Error("offline"); }) as unknown as typeof fetch)).toBeNull();
  });

  it("permits solo play only for an explicit quota response", async () => {
    const probe = (response: Response) => fetchStatus("wss://x/ws", "lobby", async () => response);
    expect(await probe(Response.json({ error: "quota" }, { status: 429 }))).toBe("quota");
    expect(await probe(new Response("Error 1027", { status: 503 }))).toBe("quota");
    expect(await probe(new Response("Too Many Requests", { status: 429 }))).toBeNull();
    expect(await probe(Response.json({ error: "unavailable" }, { status: 503 }))).toBeNull();
    expect(await probe(Response.json({ online: 16, max: 16 }))).toEqual({ online: 16, max: 16 });
  });

  it("rejects nonsense statuses", () => {
    expect(parseStatus({ online: -1, max: 16 })).toBeNull();
    expect(parseStatus({ online: 1.5, max: 16 })).toBeNull();
    expect(parseStatus({ online: 1, max: 0 })).toBeNull();
    expect(parseStatus(null)).toBeNull();
  });

  it("is full at the cap", () => {
    expect(isFull({ online: 15, max: 16 })).toBe(false);
    expect(isFull({ online: 16, max: 16 })).toBe(true);
  });

  it("thins the crowd with each player who joins, down to a floor", () => {
    expect(npcScale(0, 0.3, 0.03, 0.1)).toBe(0.3);
    expect(npcScale(1, 0.3, 0.03, 0.1)).toBeCloseTo(0.27);
    expect(npcScale(3, 0.3, 0.03, 0.1)).toBeCloseTo(0.21);
    expect(npcScale(15, 0.3, 0.03, 0.1)).toBe(0.1);
    expect(npcScale(-2, 0.3, 0.03, 0.1)).toBe(0.3);
  });
});
