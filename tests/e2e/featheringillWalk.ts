// npx tsx tests/e2e/featheringillWalk.ts
// Exercise actual player movement, collision, E interaction and room changes using local sockets.
import assert from "node:assert/strict";
import { gridPoint } from "../../shared/grid";
import { toUw } from "../../shared/interiorPlan";
import { FEATHERINGILL_INTERIOR as plan } from "../../shared/interiors/featheringill";
import { CONFIG } from "../../src/core/config";
import type { Walker } from "../../src/player/walker";
import type { RoomDoor } from "../../src/world/interiorParts";
import type { Scene } from "@babylonjs/core";
import { openGame } from "./openGame";

type Hooks = {
  walker: Walker;
  game: { scene: Scene };
  net: { join(room: string): void; room: string | null };
  buildingAccess: {
    visit(id: string): void;
    room: { hinged: { door: RoomDoor; angle: number }[] };
    prompt: string;
    leave(): void;
  };
};

const { page, close, errors } = await openGame();
try {
  page.setDefaultTimeout(8000);
  await page.routeWebSocket("**/ws?room=featheringill-hall", (socket) => socket.onMessage(() => {}));
  const measured = await page.evaluate(({ id, lobby }) => {
    const { walker, net, buildingAccess } = window as unknown as Hooks;
    net.join(lobby);
    buildingAccess.visit(id);
    const radii = walker.body.ellipsoid;
    return { room: net.room, width: 2 * radii.x, height: 2 * radii.y };
  }, { id: plan.buildingId, lobby: CONFIG.net.lobby });
  assert.equal(measured.room, plan.networkRoom);
  assert.equal(measured.height, CONFIG.student.height);
  assert.equal(measured.width, 2 * CONFIG.student.radius);

  async function place(x: number, z: number, height = 0, turn = 0) {
    const [east, north] = gridPoint(plan.grid, ...toUw(plan.frame, [x, z]));
    await page.evaluate(({ east, north, y, yaw }) => {
      (window as unknown as Hooks).walker.placeAt(east, y, north, yaw);
    }, { east, north, y: plan.elevation + height, yaw: plan.grid * Math.PI / 180 + turn });
  }

  for (const [x, z, name, turn] of [[484, 761, "134", 0], [630, 761, "136", 0], [742, 612, "138", -Math.PI / 2], [401, 755, "office", 0]] as const) {
    await place(x, z, name === "office" ? 4.25 : 0, turn);
    await page.waitForFunction((name) => (window as unknown as Hooks).buildingAccess.prompt === "Open " + name, name);
    // Hold forward long enough to walk through an unblocked doorway.
    await page.keyboard.down("w");
    await page.waitForTimeout(1050);
    await page.keyboard.up("w");
    const distance = await page.evaluate((name) => {
      const { walker, buildingAccess } = window as unknown as Hooks;
      const d = buildingAccess.room.hinged.find((s) => s.door.name === name)!.door;
      return (walker.pose.z - d.z) * d.tx - (walker.pose.x - d.x) * d.tz;
    }, name);
    assert.ok(distance < 0 && distance > -0.6, name + " should stop the player at the closed leaf");
    await page.keyboard.press("e");
    await page.waitForFunction((name) => {
      const { buildingAccess } = window as unknown as Hooks;
      return buildingAccess.room.hinged.find((s) => s.door.name === name)?.angle === 1;
    }, name);
    await page.keyboard.down("w");
    try {
      await page.waitForFunction((name) => {
        const { walker, buildingAccess } = window as unknown as Hooks;
        const d = buildingAccess.room.hinged.find((s) => s.door.name === name)!.door;
        return (walker.pose.z - d.z) * d.tx - (walker.pose.x - d.x) * d.tz > 1.35;
      }, name);
    } finally {
      await page.keyboard.up("w");
    }
    await page.keyboard.press("e");
    await page.waitForFunction((name) => {
      const { buildingAccess } = window as unknown as Hooks;
      return buildingAccess.room.hinged.find((s) => s.door.name === name)?.angle === 0;
    }, name);
    console.log(name, "opened, walked through, closed");
  }
  for (const [x, z] of [[496, 790], [495, 606], [631, 680], [631, 574]] as const) {
    await place(x, z);
    await page.waitForFunction(() => (window as unknown as Hooks).walker.canSit);
    await page.keyboard.press("e");
    await page.waitForFunction(() => !!(window as unknown as Hooks).walker.sitting);
    await page.keyboard.press("e");
    await page.waitForFunction(() => !(window as unknown as Hooks).walker.sitting);
  }
  const result = await page.evaluate(() => {
    const { game, net, buildingAccess } = window as unknown as Hooks;
    const active = game.scene.getActiveMeshes();
    const outside = active.data.slice(0, active.length).filter((m) => /treeL|paths_|buildings_|terrain/i.test(m.name));
    buildingAccess.leave();
    return { outside: outside.length, room: net.room };
  });
  assert.deepEqual(result, { outside: 0, room: CONFIG.net.lobby });
  assert.deepEqual(errors, []);
  console.log("Four seating checks passed, outdoor meshes culled, lobby restored", measured);
} finally {
  await close();
}
