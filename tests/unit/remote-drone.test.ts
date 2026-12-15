import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { avatarPose, poseKind, type AvatarState } from "../../src/player/avatarAnim";
import { droneLabel, droneTagAt, pilotFacing, pilotGaze, turnPilot } from "../../src/systems/remoteDroneMath";

const P = CONFIG.droneNet;
const stand: AvatarState = { mode: "walk", speed: 0, grounded: true, vy: 0, slide: false, ride: null, phase: 0, time: 0, climbT: 0 };
const body = { x: 0, y: 5, z: 0, yaw: 1 };

describe("pilot pose", () => {
  it("holds both hands forward at the chest with the elbows bent and the arms brought in", () => {
    const p = avatarPose({ ...stand, pilot: true });
    expect(p.armL).toBeCloseTo(P.pose.arm);
    expect(p.armR).toBeCloseTo(P.pose.arm);
    expect(p.elbowL).toBeCloseTo(P.pose.elbow);
    expect(p.elbowL).toBe(p.elbowR); // symmetric, two hands on one radio
    expect(p.armOut).toBeLessThan(0); // negative: both arms swing in toward the chest
    expect(p.outR).toBe(0);
    expect(avatarPose({ ...stand }).elbowL).not.toBeCloseTo(p.elbowL); // an idle student does not hold the radio
  });
  it("tips the head up to the drone, at least a little, never past its limit and never down", () => {
    const at = (up?: number) => avatarPose({ ...stand, pilot: true, pilotUp: up }).nod;
    expect(at()).toBeCloseTo(-P.nod);
    expect(at(0)).toBeCloseTo(-P.nod); // a drone at eye level still gets the small tilt
    expect(at(0.6)).toBeCloseTo(-0.6);
    expect(at(3)).toBeCloseTo(-P.nodMax);
    expect(at(-1)).toBeCloseTo(-P.nod);
  });
  it("sways slowly and stays on the ground: no stride, no seat, no ride", () => {
    const a = avatarPose({ ...stand, pilot: true, time: 0 }), b = avatarPose({ ...stand, pilot: true, time: 0.25 / P.pose.swayHz });
    expect(b.lean).not.toBeCloseTo(a.lean);
    expect(Math.abs(b.lean - a.lean)).toBeLessThan(0.05);
    expect(a.legL).toBe(0);
    expect(a.drop).toBe(0);
  });
  it("is its own pose kind, so the avatar blends into it once and the feet do not skate", () => {
    expect(poseKind({ ...stand, pilot: true })).toBe("pilot");
    expect(poseKind(stand)).toBe("ground");
    expect(poseKind({ ...stand, pilot: true, web: "swing" })).toBe("swing"); // a web or a flip still wins
    expect(poseKind({ ...stand, pilot: true, glide: true })).toBe("glide");
  });
  it("leaves every other pose alone", () => {
    for (const s of [stand, { ...stand, seat: "bench" as const }, { ...stand, ride: "bike" as const }, { ...stand, grounded: false, vy: -3 }]) {
      expect(avatarPose({ ...s, pilot: false })).toEqual(avatarPose(s));
    }
  });
});

describe("how a remote pilot is drawn", () => {
  it("faces the drone, and keeps the body's facing when it is nearly overhead", () => {
    expect(pilotFacing(body, { x: 0, y: 20, z: 30, yaw: 0 })).toBeCloseTo(0); // north
    expect(pilotFacing(body, { x: 30, y: 20, z: 0, yaw: 0 })).toBeCloseTo(Math.PI / 2); // east, clockwise
    expect(pilotFacing(body, { x: 0.5, y: 20, z: 0.5, yaw: 0 })).toBe(body.yaw);
  });
  it("looks up at a high drone, and not down at one on the ground", () => {
    expect(pilotGaze(body, { x: 10, y: 5 + P.eyeHeight + 10, z: 0, yaw: 0 })).toBeCloseTo(Math.PI / 4);
    expect(pilotGaze(body, { x: 10, y: 5, z: 0, yaw: 0 })).toBe(0);
    expect(pilotGaze(body, { x: 0, y: 50, z: 0, yaw: 0 })).toBeCloseTo(Math.PI / 2); // straight over: the pose caps it
  });
  it("turns toward the target a little each frame the short way round and gets there", () => {
    const one = turnPilot(0.1, 6.2, 1 / 60);
    expect(one).toBeLessThan(0.1); // through zero, not the long way
    let y = 0;
    for (let i = 0; i < 120; i++) y = turnPilot(y, 2, 1 / 60);
    expect(y).toBeCloseTo(2, 1);
  });
  it("floats the tag over the drone and words it as the owner's", () => {
    const t = droneTagAt({ x: 1, y: 30, z: 2, yaw: 0 });
    expect(t).toMatchObject({ x: 1, z: 2 });
    expect(t.y).toBeGreaterThan(30);
    expect(droneLabel("Vince")).toBe("Vince's drone");
  });
});
