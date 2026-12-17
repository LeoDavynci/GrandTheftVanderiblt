// npx tsx tests/e2e/buttrickWalk.ts
// Walks the real player (keyboard, collisions, terrain hole) down the Buttrick Hall areaway stair and back up, into the areaway
// fence and wall from both sides, and up and down the curved north ramp, logging feet height over the building base.
import assert from "node:assert/strict";
import { gridPoint, toGrid } from "../../shared/grid";
import { CONFIG } from "../../src/core/config";
import type { Walker } from "../../src/player/walker";
import { openGame } from "./openGame";

type Hooks = { walker: Pick<Walker, "placeAt" | "body"> & { yaw: number }; heightAt(x: number, z: number): number }; // yaw is private on Walker, set here to steer
type Uw = [number, number];
const GRID = 5.7;

const { page, close, errors } = await openGame();
try {
  // Buttrick's base: the lowest terrain under its footprint (buildingBase). It does not move with the areaway hole.
  const baseY = Number(process.env.BUTTRICK_BASE ?? 4.55393);

  /** Stand at (u, w) facing along the first leg, then hold W and steer along the route; returns the samples. */
  async function walk(name: string, route: Uw[], seconds: number): Promise<{ u: number; w: number; y: number }[]> {
    const [sx, sz] = gridPoint(GRID, ...route[0]!), [nx, nz] = gridPoint(GRID, ...route[1]!);
    await page.evaluate(({ sx, sz, yaw }) => {
      const { walker, heightAt } = window as unknown as Hooks;
      walker.placeAt(sx, heightAt(sx, sz) + 0.05, sz, yaw);
    }, { sx, sz, yaw: Math.atan2(nx - sx, nz - sz) });
    await page.waitForTimeout(1500); // let the chunk collisions and the fall settle
    const out: { u: number; w: number; y: number }[] = [];
    const pts = route.map((p) => gridPoint(GRID, ...p));
    let leg = 1;
    await page.keyboard.down("w");
    try {
      for (let t = 0; t < seconds * 1000; t += 60) {
        const s = await page.evaluate(() => {
          const { walker } = window as unknown as Hooks;
          const p = walker.body.position;
          return { x: p.x, z: p.z, y: p.y - walker.body.ellipsoid.y };
        });
        const [u, w] = toGrid(GRID, s.x, s.z);
        out.push({ u, w, y: s.y - baseY });
        while (leg < pts.length - 1 && Math.hypot(pts[leg]![0] - s.x, pts[leg]![1] - s.z) < 0.6) leg++;
        const target = pts[leg]!;
        if (leg === pts.length - 1 && Math.hypot(target[0] - s.x, target[1] - s.z) < 0.3) break;
        await page.evaluate((yaw) => { (window as unknown as Hooks).walker.yaw = yaw; }, Math.atan2(target[0] - s.x, target[1] - s.z));
        await page.waitForTimeout(60);
      }
    } finally {
      await page.keyboard.up("w");
    }
    const ys = out.map((p) => p.y);
    const jumps = ys.slice(1).map((y, i) => y - ys[i]!);
    const last = out[out.length - 1]!;
    console.log(`${name}: ${out.length} samples, feet ${ys[0]!.toFixed(2)} -> ${last.y.toFixed(2)} (min ${Math.min(...ys).toFixed(2)}, max ${Math.max(...ys).toFixed(2)}),`
      + ` largest change per sample up ${Math.max(0, ...jumps).toFixed(2)} down ${Math.min(0, ...jumps).toFixed(2)}, ended at u ${last.u.toFixed(2)} w ${last.w.toFixed(2)}`);
    if (process.env.WALK_TRACE) console.log(out.map((p) => `${p.u.toFixed(2)},${p.w.toFixed(2)},${p.y.toFixed(2)}`).join(" "));
    return out;
  }

  const FLOOR = -2.1, half = CONFIG.student.radius;
  const down = await walk("areaway stair down", [[-263.5, 31.8], [-259.9, 31.8], [-255.5, 31.8], [-254.2, 31.5]], 14);
  assert.ok(Math.abs(down.at(-1)!.y - FLOOR) < 0.08, "reaches the areaway floor");
  assert.ok(down.at(-1)!.u > -255.2, "gets to the landing");
  assert.ok(down.every((p, i) => i === 0 || p.y <= down[i - 1]!.y + 0.1), "never climbs on the way down (the walk paving lip is 8 cm)");
  const up = await walk("areaway stair up", [[-255.2, 31.8], [-259.9, 31.8], [-263.5, 31.6]], 14);
  assert.ok(up.at(-1)!.u < -262.5 && Math.abs(up.at(-1)!.y) < 0.2, "climbs back out to the walk");
  assert.ok(up.every((p, i) => i === 0 || p.y >= up[i - 1]!.y - 0.1), "never drops on the way up");
  const fenceOut = await walk("into the fence from the walk", [[-251.5, 27.3], [-251.5, 33]], 4);
  assert.ok(Math.max(...fenceOut.map((p) => p.w)) < 29.3 - 0.15, "the coping and fence stop the player outside");
  assert.ok(fenceOut.every((p) => p.y > -0.3), "stays on the walk");
  const fenceNorth = await walk("into the fence north of the tower", [[-243, 27.4], [-243, 34]], 4);
  assert.ok(Math.max(...fenceNorth.map((p) => p.w)) < 31.05 - 0.15, "the north run stops the player outside");
  const wallIn = await walk("into the retaining wall from the pit", [[-251.6, 30.3], [-251.6, 26]], 4);
  assert.ok(Math.min(...wallIn.map((p) => p.w)) > 29.3 + 0.1 && wallIn.every((p) => Math.abs(p.y - FLOOR) < 0.08), "the wall holds the player in the pit, on its floor");
  const pitNorth = await walk("along the pit to its north end", [[-247.5, 31.8], [-236, 31.8]], 8);
  assert.ok(Math.max(...pitNorth.map((p) => p.u)) < -237.9 - 0.1 && pitNorth.every((p) => Math.abs(p.y - FLOOR) < 0.08), "the north wall closes the pit");
  const rampUp = await walk("north ramp up", [[-211.0, 47.6], [-213.5, 47.6], [-216.1, 47.5], [-219.2, 47.0], [-222.3, 46.3], [-225.8, 45.75], [-229.0, 45.55], [-231.4, 45.25], [-232.1, 45.0]], 20);
  assert.ok(rampUp.at(-1)!.u < -231.5 && Math.abs(rampUp.at(-1)!.y - 1.85) < 0.08, "reaches the door landing");
  const rises = rampUp.slice(1).map((p, i) => p.y - rampUp[i]!.y);
  assert.ok(Math.max(...rises) < 0.1, "no step on the ramp");
  const rampDown = await walk("north ramp down", [[-231.9, 45.1], [-229.0, 45.55], [-225.8, 45.75], [-222.3, 46.3], [-219.2, 47.0], [-216.1, 47.5], [-212.0, 47.6], [-210.8, 47.6]], 20);
  assert.ok(rampDown.at(-1)!.u > -212.5, "walks back down to the north walk");
  assert.deepEqual(errors, []);
  console.log("Buttrick walk checks passed (player radius", half, ")");
} finally {
  await close();
}
