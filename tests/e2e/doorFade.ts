// npx tsx tests/e2e/doorFade.ts
// Delay the relay greeting in both directions and watch for a single-frame lobby menu.
import assert from "node:assert/strict";
import type { WebSocketRoute } from "playwright-core";
import { FEATHERINGILL_INTERIOR as plan } from "../../shared/interiors/featheringill";
import { CONFIG } from "../../src/core/config";
import type { Walker } from "../../src/player/walker";
import type { BuildingAccess } from "../../src/systems/buildingAccess";
import { openGame } from "./openGame";

const sockets: WebSocketRoute[] = [];
const greet = (ws: WebSocketRoute) => ws.send(JSON.stringify({ t: "hello", id: 1, social: true }));
const { page, errors, close } = await openGame((ws) => {
  sockets.push(ws);
  ws.onMessage(() => {});
  if (sockets.length === 1) greet(ws);
});
type Hooks = { walker: Walker; buildingAccess: BuildingAccess };
try {
  await page.evaluate((building) => {
    const { walker, buildingAccess } = window as unknown as Hooks;
    const p = walker.pose;
    // Exercise the regular E path without depending on which campus chunks are loaded.
    buildingAccess.setChunk("test", [{ building, x: p.x, y: p.y, z: p.z - 1, nx: 0, nz: 1, width: 2, height: 2.3 }]);
    const menu = document.querySelector<HTMLElement>(".u-screen")!;
    new MutationObserver(() => {
      if (!menu.hidden) document.body.dataset.menuFlashed = "true";
    }).observe(menu, { attributes: true, attributeFilter: ["hidden", "class"] });
  }, plan.buildingId);
  for (const indoors of [true, false]) {
    await page.waitForFunction(() => !!document.querySelector(".u-prompt:not(.out)"));
    await page.keyboard.press("e");
    await page.waitForFunction((inside) => (window as unknown as Hooks).walker.indoors === inside, indoors, { timeout: 10000 });
    await page.waitForTimeout(800);
    assert.equal(await page.locator(".u-fade").evaluate((e) => getComputedStyle(e).opacity), "1");
    const destination = sockets.at(-1)!;
    assert.equal(new URL(destination.url()).searchParams.get("room"), indoors ? plan.networkRoom : CONFIG.net.lobby);
    greet(destination);
    await page.waitForFunction(() => getComputedStyle(document.querySelector(".u-fade")!).opacity === "0", undefined, { timeout: 12000 });
    assert.equal(await page.evaluate(() => document.body.dataset.menuFlashed), undefined);
    console.log(indoors ? "Entered FGH" : "Exited FGH", "through black, no lobby menu");
    await page.waitForTimeout(600);
  }
  assert.deepEqual(errors, []);
} finally {
  await close();
}
