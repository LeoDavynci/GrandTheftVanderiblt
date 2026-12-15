import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BITE_HIT, cleanLook, cleanName, tidyName, decodePose, decodeRelayed, encodePose, LOOK_MAX_CHARS, NAME_MAX, parseHi, parseHitOut, parseServerMsg, parseSnowThrow, POSE_BYTES, RELAYED_BYTES, RELAYED_WEB_BYTES, WEB_BYTES, relayPose, type NetPose } from "../../src/net/protocol";
import { lerpYaw, push, sample, type Snap } from "../../src/net/interp";

const pose: NetPose = { x: 12.5, y: 3.25, z: -40.75, yaw: 1.5, speed: 5.5, vy: -2.5, grounded: true, slide: false, glide: true, squirrel: false, ride: 2, down: false, punch: false };
const snap = (t: number, x: number, over: Partial<NetPose> = {}): Snap => ({ t, pose: { ...pose, x, z: 0, ...over } });

describe("net protocol", () => {
  it("imports no engine, so the server can use it", () => {
    for (const f of ["src/net/protocol.ts", "src/net/interp.ts"]) expect(readFileSync(f, "utf8")).not.toMatch(/@babylonjs/);
  });

  it("round-trips a pose in 20 bytes", () => {
    const buf = encodePose(pose);
    expect(buf.byteLength).toBe(POSE_BYTES);
    expect(decodePose(buf)).toEqual(pose);
  });

  it("clamps speeds that do not fit and keeps flags apart", () => {
    const p = decodePose(encodePose({ ...pose, speed: 99, vy: -99, grounded: false, slide: true, squirrel: true, ride: 1 }))!;
    expect(p.speed).toBeCloseTo(31.875);
    expect(p.vy).toBe(-31);
    expect(p).toMatchObject({ grounded: false, slide: true, glide: true, squirrel: true, ride: 1 });
  });

  it("sends a squirrel's build and climbing in the action byte, through the relay, leaving the ride bits alone", () => {
    const sq: NetPose = { ...pose, ride: 0, glide: false, squirrel: true, squirrelBuild: 5, climb: true };
    const buf = encodePose(sq);
    expect(buf.byteLength).toBe(POSE_BYTES + 2);
    expect(new Uint8Array(buf)[19]! >> 4 & 3).toBe(0); // the relay reads the ride from here
    expect(decodePose(buf)).toMatchObject({ squirrel: true, squirrelBuild: 5, climb: true, ride: 0 });
    const relayed = decodeRelayed(relayPose(encodePose({ ...sq, squirrelBuild: 0, climb: false }), 9)!)!;
    expect(relayed.pose).toMatchObject({ squirrel: true, squirrelBuild: 0, climb: false });
    expect(decodePose(encodePose({ ...pose, squirrel: false, squirrelBuild: 3 }))!.squirrelBuild).toBeUndefined(); // only a squirrel carries one
  });

  it("says when the car is the FSAE car, through the relay", () => {
    const car: NetPose = { ...pose, ride: 3, glide: false, skid: { front: false, rear: false }, fsae: true };
    expect(decodeRelayed(relayPose(encodePose(car), 4)!)!.pose).toEqual(car);
    expect(encodePose({ ...car, fsae: false }).byteLength).toBe(POSE_BYTES);
    expect(decodePose(encodePose({ ...pose, ride: 2, fsae: true }))!.fsae).toBeUndefined(); // only a car can be it
    expect(parseServerMsg('{"t":"fsae","at":null}')).toEqual({ t: "fsae", at: null });
    expect(parseServerMsg('{"t":"fsae","at":{"x":1,"z":2,"yaw":3}}')).toEqual({ t: "fsae", at: { x: 1, z: 2, yaw: 3 } });
    expect(parseServerMsg('{"t":"fsae","at":{"x":1}}')).toBeNull();
  });

  it("accepts a squirrel bite as a hit move", () => {
    expect(parseHitOut(`{"t":"hit","to":3,"yaw":0,"move":${BITE_HIT}}`)).toMatchObject({ move: BITE_HIT });
    expect(parseServerMsg(`{"t":"hit","from":3,"yaw":0,"move":${BITE_HIT}}`)).toMatchObject({ move: BITE_HIT });
  });

  it("sends a car's skids in the slide and glide bits, with no new bytes, so the server needs no change", () => {
    const car: NetPose = { ...pose, ride: 3, slide: false, glide: false, skid: { front: false, rear: true } };
    const buf = encodePose(car);
    expect(buf.byteLength).toBe(POSE_BYTES);
    expect(decodePose(buf)).toEqual(car);
    expect(decodeRelayed(relayPose(encodePose({ ...car, skid: { front: true, rear: false } }), 4)!)!.pose.skid).toEqual({ front: true, rear: false });
    // On foot the bits keep their meaning and there is no skid.
    expect(decodePose(encodePose({ ...pose, ride: 0, slide: true }))).toMatchObject({ slide: true });
    expect(decodePose(encodePose({ ...pose, ride: 0, slide: true }))!.skid).toBeUndefined();
  });

  it("relays with the sender's id and rejects anything the wrong size or kind", () => {
    const out = relayPose(encodePose(pose), 7)!;
    expect(out.byteLength).toBe(RELAYED_BYTES);
    expect(decodeRelayed(out)).toEqual({ id: 7, pose });
    expect(relayPose(new ArrayBuffer(5), 1)).toBeNull();
    const wrongKind = new Uint8Array(encodePose(pose)); wrongKind[0] = 9;
    expect(relayPose(wrongKind.buffer, 1)).toBeNull();
    expect(decodeRelayed(new ArrayBuffer(3))).toBeNull();
  });

  it("relays a furniture sitting pose at its seat height", () => {
    const sitting = { ...pose, seatHeight: 0.48 };
    expect(decodeRelayed(relayPose(encodePose(sitting), 7)!)).toEqual({ id: 7, pose: sitting });
  });

  it("relays emotes with or without a seat and ignores unknown emote codes", () => {
    const emoting = { ...pose, emote: "wave" as const };
    const sitting = { ...emoting, seatHeight: 0.47 };
    expect(decodeRelayed(relayPose(encodePose(emoting), 7)!)).toEqual({ id: 7, pose: emoting });
    expect(decodeRelayed(relayPose(encodePose(sitting), 7)!)).toEqual({ id: 7, pose: sitting });
    const invalid = new Uint8Array(encodePose(sitting));
    invalid[invalid.length - 1] = 255;
    expect(decodePose(invalid.buffer)).toEqual({ ...pose, seatHeight: sitting.seatHeight });
  });

  it("relays the mounted attack and side only on two-wheeler poses", () => {
    const attacking = { ...pose, mountedStrike: "kickLeft" as const };
    expect(decodeRelayed(relayPose(encodePose(attacking), 7)!)).toEqual({ id: 7, pose: attacking });
    expect(decodePose(encodePose({ ...attacking, ride: 3 }))?.mountedStrike).toBeUndefined();
  });

  it("accepts a snowball direction and strips client-provided sender IDs", () => {
    const shot = { t: "snow", origin: { x: 1, y: 2, z: 3 }, direction: { x: 0, y: 0, z: 1 } };
    expect(parseSnowThrow(JSON.stringify({ ...shot, id: 999 }))).toEqual(shot);
    expect(parseServerMsg(JSON.stringify({ ...shot, id: 2 }))).toEqual({ ...shot, id: 2 });
    expect(parseSnowThrow(JSON.stringify({ ...shot, direction: { x: 0, y: 0, z: 10 } }))).toBeNull();
  });

  it("rejects a pose with a non-finite position", () => {
    expect(decodePose(encodePose({ ...pose, x: NaN }))).toBeNull();
  });

  it("cleans names and looks before they are relayed", () => {
    expect(cleanName("  <b>Vince</b>  ")).toBe("bVinceb");
    expect(cleanName("x".repeat(100))).toHaveLength(NAME_MAX);
    expect(cleanName(42)).toBe("Student");
    expect(tidyName("  <>  ")).toBe(""); // nothing usable: the join form keeps its button off
    expect(tidyName("  Ann Lee ")).toBe("Ann Lee");
    expect(cleanLook({ hair: 3 })).toEqual({ hair: 3 });
    expect(cleanLook([1])).toBeNull();
    expect(cleanLook({ big: "x".repeat(LOOK_MAX_CHARS) })).toBeNull();
  });

  it("parses messages and ignores junk", () => {
    expect(parseHi(JSON.stringify({ t: "hi", name: "Ann", look: { a: 1 } }))).toEqual({ t: "hi", name: "Ann", look: { a: 1 } });
    expect(parseHi("not json")).toBeNull();
    expect(parseHi(JSON.stringify({ t: "other" }))).toBeNull();
    expect(parseServerMsg(JSON.stringify({ t: "hello", id: 3 }))).toEqual({ t: "hello", id: 3 });
    expect(parseServerMsg(JSON.stringify({ t: "leave", id: 3 }))).toEqual({ t: "leave", id: 3 });
    expect(parseServerMsg(JSON.stringify({ t: "join", id: 4, name: "Bo", look: null }))).toEqual({ t: "join", id: 4, name: "Bo", look: null });
    expect(parseServerMsg(JSON.stringify({ t: "hello" }))).toBeNull();
  });
});

describe("interpolation", () => {
  it("blends between the two snapshots around the time", () => {
    const buf = [snap(0, 0), snap(100, 10)];
    expect(sample(buf, 50)!.x).toBeCloseTo(5);
    expect(sample(buf, 25)!.x).toBeCloseTo(2.5);
  });

  it("holds the ends instead of guessing", () => {
    const buf = [snap(100, 4), snap(200, 8)];
    expect(sample(buf, 0)!.x).toBe(4);
    expect(sample(buf, 999)!.x).toBe(8);
    expect(sample([], 5)).toBeNull();
  });

  it("does not slide across a teleport", () => {
    const buf = [snap(0, 0), snap(100, 500)];
    expect(sample(buf, 50)!.x).toBe(0);
    expect(sample(buf, 100)!.x).toBe(500);
  });

  it("turns the short way round", () => {
    expect(lerpYaw(3, -3, 0.5)).toBeCloseTo(Math.PI, 5);
    expect(Math.abs(lerpYaw(0.1, 6.2, 0.5))).toBeLessThan(0.1);
  });

  it("keeps only the newest snapshots", () => {
    const buf: Snap[] = [];
    for (let i = 0; i < 40; i++) push(buf, snap(i, i), 10);
    expect(buf).toHaveLength(10);
    expect(buf[0]!.t).toBe(30);
  });
});

describe("web in a pose", () => {
  const web = { mode: 1 as const, hand: 1 as const, tilt: -1 as const, ax: 12.5, ay: 30.25, az: -8 };
  it("round trips, and costs bytes only while webbing", () => {
    expect(encodePose({ ...pose }).byteLength).toBe(20);
    const buf = encodePose({ ...pose, web });
    expect(buf.byteLength).toBe(WEB_BYTES);
    expect(decodePose(buf)?.web).toEqual(web);
    expect(decodePose(encodePose({ ...pose }))?.web).toBeUndefined();
  });
  it("is relayed with the sender's id", () => {
    const out = relayPose(encodePose({ ...pose, web }), 7)!;
    expect(out.byteLength).toBe(RELAYED_WEB_BYTES);
    const m = decodeRelayed(out)!;
    expect(m.id).toBe(7); expect(m.pose.web).toEqual(web); expect(m.pose.x).toBe(pose.x);
  });
  it("carries the zip fling, its flip, and a flip in progress with or without a web", () => {
    for (const zip of ["fling", "flip"] as const) expect(decodePose(encodePose({ ...pose, web: { ...web, mode: 3, zip } }))?.web).toEqual({ ...web, mode: 3, zip });
    for (const roll of [0, 1, 2, 3] as const) {
      const alone = decodePose(encodePose({ ...pose, roll }))!;
      expect(alone.roll).toBe(roll); expect(alone.web).toBeUndefined();
      const both = decodePose(encodePose({ ...pose, roll, web: { ...web, mode: 3, zip: "flip" } }))!;
      expect(both.roll).toBe(roll); expect(both.web?.mode).toBe(3);
    }
    expect(decodePose(encodePose({ ...pose, web }))?.roll).toBeUndefined();
  });
  it("drops a web with a nonsense anchor, keeping the pose", () => {
    const b = new DataView(encodePose({ ...pose, web })); b.setFloat32(25, NaN);
    const p = decodePose(b.buffer);
    expect(p).not.toBeNull(); expect(p?.web).toBeUndefined();
  });
});
