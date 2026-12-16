// Saves the five Google Earth reference shots for one building (four obliques and a top-down) without
// driving a browser by hand. Private reference only: never copy the output into assets.
// Run: npx tsx tests/e2e/capture.ts <slug> <lat> <lon> <reach> [outDir]
// Set SHOTS=ne,top to retake only those shots (for example after a popup covered one).
// reach is the same number the builder passes to fitViews (about the longest side in meters).
import { appendFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { launchBrowser } from "./browser";

const [slug, latArg, lonArg, reachArg, outArg] = process.argv.slice(2);
const lat = Number(latArg), lon = Number(lonArg), reach = Number(reachArg);
if (!slug || ![lat, lon, reach].every(Number.isFinite)) throw new Error("usage: capture.ts <slug> <lat> <lon> <reach> [outDir]");
const out = resolve(outArg ?? `data/reference/${slug}`);
mkdirSync(out, { recursive: true });

const GROUND = 165; // meters, campus altitude in Earth's URL
// Names match fitViews: the camera stands at that corner, so it looks the opposite way.
const shots = [
  { name: "ne", heading: 225, tilt: 63, distance: reach * 2.2 },
  { name: "se", heading: 315, tilt: 63, distance: reach * 2.2 },
  { name: "sw", heading: 45, tilt: 63, distance: reach * 2.2 },
  { name: "nw", heading: 135, tilt: 63, distance: reach * 2.2 },
  { name: "top", heading: 0, tilt: 0, distance: reach * 3 },
];
// Earth web popups at this viewport size: the close button of the promo dialog, two tooltip
// "Dismiss" links, then a side card.
// The dialog can appear late on any load, so these run before every shot. Recheck them if popups show up in the output.
const DISMISS: [number, number][] = [[953, 234], [45, 148], [751, 163], [989, 404], [1183, 245]];

const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 1500, height: 950 } });
  for (const s of shots.filter((x) => !process.env.SHOTS || process.env.SHOTS.split(",").includes(x.name))) {
    await page.goto("about:blank");
    await page.goto(`https://earth.google.com/web/@${lat},${lon},${GROUND}a,${Math.round(s.distance)}d,35y,${s.heading}h,${s.tilt}t,0r`, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await page.waitForTimeout(20_000); // Earth streams tiles with no ready signal
    for (const [x, y] of DISMISS) { await page.mouse.click(x, y); await page.waitForTimeout(700); }
    await page.waitForTimeout(3000);
    // The crop drops the toolbar and keeps the bottom bar, which shows the imagery date.
    await page.screenshot({ path: `${out}/ge-${s.name}.png`, clip: { x: 0, y: 90, width: 1500, height: 860 }, timeout: 30_000 });
    appendFileSync(`${out}/README.md`, `ge-${s.name}.png | ${s.name} view, Google Earth web | captured ${new Date().toISOString().slice(0, 10)}\n`);
    console.log("wrote", `${out}/ge-${s.name}.png`);
  }
} finally {
  await browser.close();
}
const pairs = `${out}/pairs.json`;
if (!existsSync(pairs)) writeFileSync(pairs, JSON.stringify(shots.map((s) => ({ ref: `ge-${s.name}.png`, view: `fit-${slug}-${s.name}` })), null, 2) + "\n");
