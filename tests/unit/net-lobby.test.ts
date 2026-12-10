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
    expect(npcScale(0, 0.12, 0.2)).toBe(1);
    expect(npcScale(1, 0.12, 0.2)).toBeCloseTo(0.88);
    expect(npcScale(3, 0.12, 0.2)).toBeCloseTo(0.64);
    expect(npcScale(15, 0.12, 0.2)).toBe(0.2);
    expect(npcScale(-2, 0.12, 0.2)).toBe(1);
  });
});
