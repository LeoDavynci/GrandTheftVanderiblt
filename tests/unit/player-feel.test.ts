import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { avatarPose, type AvatarState } from "../../src/player/avatarAnim";
import { rideSpeed } from "../../src/player/moves";
import { stateFovExtra } from "../../src/player/speedFov";

const base: AvatarState = { mode: "walk", speed: 0, grounded: true, vy: 0, slide: false, ride: null, phase: 0, time: 0, climbT: 0 };
const still = { swinging: false, diving: false, fallSpeed: 0, releaseAge: -1, reduceMotion: false };

describe("player feel", () => {
  it("walks at an ordinary walking pace, inside the crowd's range and in the walk shape of the gait", () => {
    expect(CONFIG.student.walk).toBeGreaterThanOrEqual(CONFIG.crowd.speedMin);
    expect(CONFIG.student.walk).toBeLessThanOrEqual(CONFIG.crowd.speedMax);
    expect(CONFIG.student.walk).toBeLessThan(CONFIG.avatar.gait.runBlend[0]);
  });

  it("gives the player's slow walk the full walking arm swing", () => {
    const at = (speed: number) => Math.max(...Array.from({ length: 16 }, (_, i) => avatarPose({ ...base, speed, phase: (i / 16) * Math.PI * 2 }).armL));
    expect(at(CONFIG.student.walk)).toBeCloseTo(at(CONFIG.avatar.gait.walkRef), 2);
  });

  it("swings the walking arms further back than forward", () => {
    const arms = Array.from({ length: 32 }, (_, i) => avatarPose({ ...base, speed: CONFIG.student.walk, phase: (i / 32) * Math.PI * 2 }).armL);
    expect(-Math.min(...arms)).toBeGreaterThan(Math.max(...arms) + 0.1);
  });

  it("never throws the player's arms up in the idle stretch, while the crowd still stretches", () => {
    const I = CONFIG.avatar.idle, t = I.stretchAfter + I.stretchSec / 2;
    const npc = avatarPose({ ...base, idleT: t }), player = avatarPose({ ...base, idleT: t, noStretch: true });
    expect(npc.armL).toBeGreaterThan(2);
    expect(player.armL).toBeLessThan(1);
  });

  it("lets bikes and scooters back up on S from a stop, up to their reverse speed", () => {
    for (const spec of [CONFIG.bike, CONFIG.scooter]) {
      let v = 0;
      for (let i = 0; i < 200; i++) v = rideSpeed(v, -1, spec, 1 / 60);
      expect(v).toBeCloseTo(-spec.reverse, 6);
      for (let i = 0; i < 200; i++) v = rideSpeed(v, 0, spec, 1 / 60);
      expect(v).toBe(0);
    }
  });

  it("widens the view while sprinting, from nothing at a run to the sprint cap at full sprint", () => {
    const S = CONFIG.student, max = CONFIG.camera.swingCam.sprintMaxDeg;
    expect(stateFovExtra({ ...still, speed: S.run, sprinting: true })).toBe(0);
    expect(stateFovExtra({ ...still, speed: S.sprint, sprinting: true })).toBeCloseTo(max);
    expect(stateFovExtra({ ...still, speed: S.sprint, sprinting: false })).toBe(0);
  });
});
