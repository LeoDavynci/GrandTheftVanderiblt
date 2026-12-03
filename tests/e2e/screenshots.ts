// Starts Vite, opens the game in headless Chrome, and saves a PNG per preset view into tests/e2e/out.
// Headless Chrome uses software rendering, so these check layout and appearance, never speed.
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { createServer } from "vite";
import { VIEWS } from "./views";

const OUT = resolve("tests/e2e/out");
const PORT = 5199;
mkdirSync(OUT, { recursive: true });

const server = await createServer({ server: { port: PORT, strictPort: true }, logLevel: "warn" });
await server.listen();
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
let failed = false;
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`http://localhost:${PORT}/`);
  // The page exposes game and walker in dev builds. Wait until buildings.json has produced the big merged mesh.
  await page.waitForFunction(() => {
    const g = (window as unknown as { game?: { scene: { meshes: { getTotalVertices(): number }[] } } }).game;
    return !!g && g.scene.meshes.some((m) => m.getTotalVertices() > 1000);
  }, undefined, { timeout: 60_000 });

  for (const v of VIEWS) {
    await page.evaluate(
      (view) => (window as unknown as { walker: { setFixedView(v: unknown): void } }).walker.setFixedView(view),
      { pos: v.pos, target: v.target },
    );
    await page.waitForTimeout(500); // a few software-rendered frames
    const file = `${OUT}/${v.name}.png`;
    await page.locator("#game").screenshot({ path: file });
    console.log("wrote", file);
  }
  if (errors.length) { console.error("page errors:\n" + errors.join("\n")); failed = true; }
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
