import { describe, expect, it } from "vitest";
import { sharedHour, sharedTotalHours } from "../../src/net/clock";
import { cleanSay, decodePose, encodePose, parseHitOut, parseSayOut, parseServerMsg } from "../../src/net/protocol";

describe("shared clock", () => {
  it("gives the weather schedule the same total hours to everyone", () => {
    const t = 1_800_000_000_000;
    expect(sharedTotalHours(t, 96)).toBe(sharedTotalHours(t, 96));
    expect(sharedTotalHours(t + 96 * 60000, 96) - sharedTotalHours(t, 96)).toBeCloseTo(24);
  });
  it("gives the same hour to everyone at the same instant, in range", () => {
    const t = 1_800_000_000_000;
    expect(sharedHour(t, 24, 10.5)).toBe(sharedHour(t, 24, 10.5));
    for (const d of [0, 1e3, 7e8, -5e6]) { const h = sharedHour(t + d, 24, 10.5); expect(h).toBeGreaterThanOrEqual(0); expect(h).toBeLessThan(24); }
  });
  it("runs a full day in dayMinutes", () => {
    const t = 1_800_000_000_000, h = sharedHour(t, 24, 0);
    expect(sharedHour(t + 24 * 60_000, 24, 0)).toBeCloseTo(h, 6);
    expect((sharedHour(t + 60_000, 24, 0) - h + 24) % 24).toBeCloseTo(1, 6);
  });
});

describe("hits and the new pose flags", () => {
  it("carries down and punch through a pose", () => {
    const p = { x: 1, y: 2, z: 3, yaw: 0.5, speed: 1, vy: 0, grounded: true, slide: false, glide: false, squirrel: false, ride: 2 as const, down: true, punch: false };
    expect(decodePose(encodePose(p))).toMatchObject({ down: true, punch: false, ride: 2, grounded: true });
    expect(decodePose(encodePose({ ...p, down: false, punch: true }))).toMatchObject({ down: false, punch: true, ride: 2 });
  });
  it("accepts a sane hit and rejects junk", () => {
    expect(parseHitOut('{"t":"hit","to":3,"yaw":1.2,"move":2}')).toEqual({ t: "hit", to: 3, yaw: 1.2, move: 2 });
    for (const bad of ['{"t":"hit","to":3,"yaw":1,"move":9}', '{"t":"hit","to":"x","yaw":1,"move":0}', '{"t":"hit","to":1,"yaw":null,"move":0}', "nope"]) expect(parseHitOut(bad)).toBeNull();
    expect(parseServerMsg('{"t":"hit","from":4,"yaw":0.3,"move":1}')).toEqual({ t: "hit", from: 4, yaw: 0.3, move: 1 });
    expect(parseServerMsg('{"t":"hit","from":4,"yaw":0.3,"move":99}')).toBeNull();
  });
});

import { minimapOffset } from "../../src/ui/mapMath";
describe("minimap dots", () => {
  it("places a nearby player inside the rim, north up", () => {
    const m = minimapOffset(0, 45, 0, 90); // 45 m north of us, radius 90
    expect(m.far).toBe(false); expect(m.x).toBeCloseTo(0); expect(m.y).toBeCloseTo(-0.5);
  });
  it("pins a far player to the rim in their direction, and turns with the map", () => {
    const e = minimapOffset(900, 0, 0, 90);
    expect(e).toMatchObject({ far: true }); expect(e.x).toBeCloseTo(1); expect(e.y).toBeCloseTo(0);
    const t = minimapOffset(900, 0, -Math.PI / 2, 90); // facing east: east is now up
    expect(t.x).toBeCloseTo(0); expect(t.y).toBeCloseTo(-1);
  });
});

import { hasRoom, seatSpot } from "../../src/net/seat";
import { parseSeatOut } from "../../src/net/protocol";
describe("riding along", () => {
  it("fits one on a scooter or bike, three in a car, nobody on foot", () => {
    expect([hasRoom(0, 0), hasRoom(1, 0), hasRoom(1, 1), hasRoom(2, 0), hasRoom(3, 2), hasRoom(3, 3)]).toEqual([false, true, false, true, true, false]);
  });
  it("seats the passenger straight behind the driver", () => {
    const north = seatSpot(10, 20, 0, 1); expect(north.x).toBeCloseTo(10); expect(north.z).toBeLessThan(20);
    const east = seatSpot(10, 20, Math.PI / 2, 2); expect(east.x).toBeLessThan(10); expect(east.z).toBeCloseTo(20);
  });
  it("reads board and unboard, and rejects junk", () => {
    expect(parseSeatOut('{"t":"board","to":3}')).toEqual({ t: "board", to: 3 });
    expect(parseSeatOut('{"t":"unboard"}')).toEqual({ t: "unboard" });
    for (const bad of ['{"t":"board","to":"x"}', '{"t":"board"}', "nope"]) expect(parseSeatOut(bad)).toBeNull();
  });
});

describe("chat", () => {
  it("cleans and bounds a line, drops empty ones", () => {
    expect(cleanSay("  hi\u0007 there  ")).toBe("hi there");
    expect(cleanSay("x".repeat(500))).toHaveLength(140);
    expect(parseSayOut('{"t":"say","text":"   "}')).toBeNull();
    expect(parseSayOut('{"t":"say","text":"yo"}')).toEqual({ text: "yo", token: "" });
  });
  it("reads a relayed line", () => {
    expect(parseServerMsg('{"t":"say","id":3,"name":"Ann","text":"hey"}')).toEqual({ t: "say", id: 3, name: "Ann", text: "hey" });
    expect(parseServerMsg('{"t":"say","id":3,"name":"Ann","text":""}')).toBeNull();
  });
});
