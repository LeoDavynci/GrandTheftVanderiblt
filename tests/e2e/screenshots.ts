// Starts Vite, opens the game in headless Chrome, and saves a PNG per preset view into tests/e2e/out.
// Runs on the GPU (see browser.ts), but headless frame rates still say nothing about the laptop: these check layout and appearance.
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { openGame } from "./openGame";
import { VIEWS } from "./views";

const OUT = resolve("tests/e2e/out");
mkdirSync(OUT, { recursive: true });

const { page, errors, close } = await openGame();
let failed = false;
try {
  const args = process.argv.slice(2);
  const only = args.find((a) => !a.startsWith("--")); // optional name prefix, e.g. fit-kirkland
  const clean = args.includes("--clean"); // hide trees, props, people, weather and the HUD so only buildings, ground and sky show
  const suffix = clean ? "-clean" : "";
  const hideArg = args.find((a) => a.startsWith("--hide="))?.slice(7); // regex of mesh names to disable, to find which layer a flicker belongs to
  if (hideArg) await page.evaluate((re) => {
    const g = (window as unknown as { game: { scene: { meshes: { name: string; setEnabled(b: boolean): void }[] } } }).game;
    for (const m of g.scene.meshes) if (new RegExp(re).test(m.name)) m.setEnabled(false);
  }, hideArg);
  if (clean) {
    await page.evaluate(() => {
      const hide = /^(treeL|coniferL|benchL|lamp|crowd|ambient|rain|player|avatar|scooter|bike|wheel)/;
      const g = (window as unknown as { game: { scene: { meshes: { name: string; setEnabled(b: boolean): void }[] } } }).game;
      for (const m of g.scene.meshes) if (hide.test(m.name)) m.setEnabled(false);
      const ui = document.getElementById("ui");
      if (ui) ui.style.display = "none";
      // Weather is random per run; clean shots snap to clear skies (no blend, dry ground) so colours compare across rounds and
      // single-view runs match full ones (dev-only hook from main.ts).
      (window as unknown as { snapWeather?: (k: "clear") => void }).snapWeather?.("clear");
    });
  }
  for (const v of VIEWS.filter((x) => !only || x.name.startsWith(only))) {
    const frame = await page.evaluate(
      (view) => {
        const w = window as unknown as { game: { scene: { getFrameId(): number }; systems: { hour?: number }[] }; walker: { setFixedView(v: unknown): void; rescue(x: number, y: number, z: number): void }; heightAt?: (x: number, z: number) => number };
        const up = (p: number[]): number[] => [p[0]!, p[1]! + (w.heightAt?.(p[0]!, p[2]!) ?? 0), p[2]!];
        const clock = w.game.systems.find((system) => Object.hasOwn(system, "hour"));
        if (clock && view.hour !== undefined) clock.hour = view.hour;
        const t = up(view.target);
        w.walker.rescue(t[0]!, t[1]!, t[2]!); // chunks stream around the player, so stand at the target
        w.walker.setFixedView({ pos: up(view.pos), target: t });
        return w.game.scene.getFrameId();
      },
      { pos: v.pos, target: v.target, hour: v.hour },
    );
    // Time alone does not guarantee a rendered frame after a long jump on software WebGL.
    await page.waitForFunction(({ x, z, frame }) => {
      const w = window as unknown as { game: { scene: {
        activeCamera: { position: { x: number; z: number } } | null;
        getFrameId(): number;
      } } };
      const scene = w.game.scene, camera = scene.activeCamera;
      return camera && Math.hypot(camera.position.x - x, camera.position.z - z) < 0.01 && scene.getFrameId() >= frame + 8;
    }, { x: v.pos[0], z: v.pos[2], frame }, { timeout: 60000 });
    const file = `${OUT}/${v.name}${suffix}.png`;
    await page.locator("#game").screenshot({ path: file });
    console.log("wrote", file);
  }
  if (errors.length) { console.error("page errors:\n" + errors.join("\n")); failed = true; }
} finally {
  await close();
}
process.exit(failed ? 1 : 0);
