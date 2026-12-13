import { expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { SquirrelActions } from "../../src/player/squirrelActions";
import { scurry } from "../../src/player/squirrelMoves";
import { newSquirrel, stepSquirrel } from "../../src/props/ambientMath";
import { planHunt, swoop } from "../../src/props/hunt";

const q = CONFIG.squirrelActions, a = CONFIG.ambient;
const p = { x: 0, y: 0, z: 0 };

it("searches only nearby bins at ground level and refills them independently", () => {
  const s = new SquirrelActions();
  const bins = [{ ...p, x: 1 }, { ...p, z: 1.5 }];
  expect(s.search({ ...p, y: 4 }, bins)).toMatch(/Look/);
  expect(s.search({ ...p, x: 6 }, bins)).toMatch(/Look/);
  expect(s.search(p, bins)).toContain("1/");
  expect(s.search(p, bins)).toContain("Picked clean");
  expect(s.search(bins[1]!, bins)).toContain("2/");
  s.tick(q.refillSec);
  expect(s.search(p, bins)).toContain("3/");
  expect(s.search(bins[1]!, bins)).toContain("full");
});

it("consumes a snack for a temporary boost without stacking", () => {
  const s = new SquirrelActions();
  s.eat();
  expect(s.boosted).toBe(false);
  s.search(p, [p]);
  s.eat();
  expect(s.boosted).toBe(true);
  expect(scurry(0, 0, { x: 1, z: 0 }, true, false, 1, s.boosted).vx).toBeGreaterThan(CONFIG.squirrel.run);
  s.tick(q.boostSec / 2);
  s.eat();
  s.tick(q.boostSec / 2);
  expect(s.boosted).toBe(false);
});

it("limits repeated nips", () => {
  const s = new SquirrelActions();
  expect(s.bite(() => true)).toMatch(/startled/);
  expect(s.bite(() => true)).toBeNull();
  s.tick(q.biteDelay);
  expect(s.bite(() => false)).toMatch(/closer/);
});

it("only dives along open routes at exposed squirrels and gives them a chance to flee", () => {
  const prey = { ...newSquirrel(() => 0), state: "idle" as const, z: 3 };
  expect(planHunt(0, true, p, [prey], () => false)).toBeNull();
  expect(planHunt(0, true, p, [{ ...prey, state: "climb" }], () => true)).toBeNull();
  for (const owl of [true, false]) {
    const h = planHunt(0, owl, p, [prey], () => true)!;
    expect(h.owl).toBe(owl);
    expect(swoop(h, 0).pitch).toBeLessThan(0);
    const b = swoop(h, a.huntDuration / 2);
    expect(b).toMatchObject({ x: prey.x, z: prey.z, height: a.huntLow });
    expect(swoop(h, a.huntDuration).pitch).toBeGreaterThan(0);
    expect(stepSquirrel(prey, 0.1, { px: b.x, pz: b.z, findTree: () => null, rng: () => 0 }, a).state).toBe("flee");
  }
});
