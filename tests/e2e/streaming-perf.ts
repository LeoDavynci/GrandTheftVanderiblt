// npm run perf:stream. Flies the player across the whole baked slice and reports hitches and memory growth.
// Uses the real GPU (Metal on a Mac) and keeps timers unthrottled, so run it on the laptop, not in CI.
import { chromium } from "playwright-core";
import { createServer } from "vite";

const SPEED = Number(process.env.SPEED ?? 30); // m/s, a sprint is 8.25 so 30 stresses streaming harder than any real walk
const server = await createServer({ server: { port: 5196, strictPort: true }, logLevel: "silent" });
await server.listen();
const browser = await chromium.launch({
  headless: true,
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--disable-renderer-backgrounding", "--disable-background-timer-throttling",
    "--disable-backgrounding-occluded-windows", "--enable-precise-memory-info", "--js-flags=--expose-gc"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.addInitScript("window.__name = (f) => f;");
await page.addInitScript(() => { HTMLCanvasElement.prototype.requestPointerLock = async () => {}; });
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("framenavigated", (f) => { if (f === page.mainFrame()) console.log("navigated", f.url()); });
page.on("console", (m) => { const t = m.text(); if (/reload|optimiz|error/i.test(t)) console.log("console", m.type(), t.slice(0, 160)); });
await page.goto("http://localhost:5196/");
await page.waitForFunction(() => !!(window as unknown as { streamerStats?: () => unknown }).streamerStats?.(), undefined, { timeout: 60_000 });
await page.getByRole("button", { name: "PLAY", exact: true }).click({ timeout: 90_000 });

const result = await page.evaluate(async (speed) => {
  const w = window as unknown as Record<string, any>;
  const game = w.game, walker = w.walker, heightAt = w.heightAt as (x: number, z: number) => number;
  const manifest = await (await fetch("/world/terrain.json")).json() as { chunks: { cx: number; cz: number }[] };
  const cs = 128, xs = manifest.chunks.map((c) => c.cx * cs), zs = manifest.chunks.map((c) => c.cz * cs);
  const [x0, x1, z0, z1] = [Math.min(...xs) + 64, Math.max(...xs) + 64, Math.min(...zs) + 64, Math.max(...zs) + 64];
  // Serpentine over the whole slice: east along the south edge, north a third, west, north a third, east again.
  const dz = (z1 - z0) / 3;
  const pts: [number, number][] = [[x0, z0], [x1, z0], [x1, z0 + dz], [x0, z0 + dz], [x0, z0 + 2 * dz], [x1, z0 + 2 * dz], [x1, z1], [x0, z1]];
  const gc = (): number => { w.gc?.(); return (performance as any).memory.usedJSHeapSize / 1048576; };
  const stat = () => ({ meshes: game.scene.meshes.length, geoms: game.scene.geometries.length, verts: game.scene.getTotalVertices(), chunks: w.streamerStats().loaded });
  walker.body.position.set(pts[0]![0], heightAt(pts[0]![0], pts[0]![1]) + 1, pts[0]![1]);
  await new Promise((r) => setTimeout(r, 2500));
  const heap0 = gc(), stat0 = stat();
  const frames: number[] = []; let last = performance.now();
  const obs = game.scene.onAfterRenderObservable.add(() => { const n = performance.now(); frames.push(n - last); last = n; });
  const samples: { t: number; heap: number; chunks: number; meshes: number }[] = [];
  let leg = 1, t0 = performance.now(), nextSample = 0;
  while (leg < pts.length) {
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    const target = pts[leg]!, p = walker.body.position;
    const dx = target[0] - p.x, dzz = target[1] - p.z, d = Math.hypot(dx, dzz);
    const step = Math.min(d, speed / 60);
    if (d < 1) { leg++; continue; }
    const nx = p.x + (dx / d) * step, nz = p.z + (dzz / d) * step;
    walker.body.position.set(nx, heightAt(nx, nz) + 1, nz);
    const now = performance.now();
    if (now >= nextSample) { nextSample = now + 5000; samples.push({ t: Math.round((now - t0) / 1000), heap: Math.round((performance as any).memory.usedJSHeapSize / 1048576), chunks: w.streamerStats().loaded, meshes: game.scene.meshes.length }); }
  }
  game.scene.onAfterRenderObservable.remove(obs);
  await new Promise((r) => setTimeout(r, 1500));
  const heap1 = gc(), stat1 = stat();
  const f = frames.slice(5).sort((a, b) => a - b), n = f.length;
  return {
    seconds: Math.round((performance.now() - t0) / 1000), frames: n, p50: +f[n >> 1]!.toFixed(1), p99: +f[Math.floor(n * 0.99)]!.toFixed(1), max: +f[n - 1]!.toFixed(1),
    over33: f.filter((v) => v > 33.4).length, over50: f.filter((v) => v > 50).length, over100: f.filter((v) => v > 100).length,
    heapStartMB: +heap0.toFixed(1), heapEndMB: +heap1.toFixed(1), stat0, stat1, maxOpMs: +w.streamerStats().maxOpMs.toFixed(1), samples,
  };
}, SPEED);
console.log(JSON.stringify(result, null, 1));
if (errors.length) console.error("page errors:", errors);
await browser.close();
await server.close();
const bad = result.over50 > 0 || result.heapEndMB - result.heapStartMB > 20 || result.stat1.meshes > result.stat0.meshes + 40;
console.log(bad ? "RESULT: needs attention" : "RESULT: no frame over 50 ms, memory and mesh counts flat");
process.exitCode = errors.length || bad ? 1 : 0; // set, do not exit: process.exit can cut off buffered stdout
