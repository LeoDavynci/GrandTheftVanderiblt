// Dev only: F2 opens a panel of sliders bound to the movement config, so feel is tuned by playing instead of edit and reload.
// Changes last until the page reloads. "Copy changes" puts them on the clipboard to paste into src/core/config.ts.
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import { changedLines, tunablesOf, type Tunable } from "./tunables";

const KEY = "F2";

/** The blocks worth tuning by feel. Code reads these live; values copied once at load (physics rate, car body offset) need a reload. */
const groups = (): [string, object][] => [
  ["student", CONFIG.student], ["locomotion", CONFIG.locomotion], ["jump", CONFIG.jump], ["moves", CONFIG.moves], ["funMode.swing", CONFIG.funMode.swing],
  ["camera.rig", CONFIG.camera.rig], ["carPhysics", CONFIG.carPhysics],
];

export class TuningPanel implements System {
  readonly runWhenPaused = true;
  private el: HTMLDivElement | null = null;

  constructor(private input: Input) {
    window.addEventListener("keydown", (e) => { if (e.code === KEY) e.preventDefault(); });
  }

  update(): void {
    if (!this.input.pressed(KEY)) return;
    if (this.el) { this.el.remove(); this.el = null; return; }
    this.el = this.build();
    document.body.appendChild(this.el);
    document.exitPointerLock(); // free the mouse for the sliders; click the game to look around again
  }

  private build(): HTMLDivElement {
    const root = document.createElement("div");
    root.id = "tuning-panel";
    Object.assign(root.style, { position: "fixed", right: "8px", top: "8px", bottom: "8px", width: "340px", overflowY: "auto", zIndex: "20",
      background: "rgba(0,0,0,0.82)", color: "#eee", font: "11px ui-monospace, Menlo, monospace", padding: "8px", borderRadius: "6px", pointerEvents: "auto" });
    const all: Tunable[] = [];
    const bar = root.appendChild(document.createElement("div"));
    bar.textContent = "Tuning (F2 closes) ";
    const copy = bar.appendChild(document.createElement("button"));
    copy.textContent = "Copy changes";
    copy.onclick = () => { void navigator.clipboard.writeText(changedLines(all) || "no changes"); copy.textContent = "Copied"; };
    for (const [name, block] of groups()) {
      const det = root.appendChild(document.createElement("details"));
      det.appendChild(document.createElement("summary")).textContent = name;
      for (const t of tunablesOf(block, name)) {
        all.push(t);
        const row = det.appendChild(document.createElement("div"));
        Object.assign(row.style, { display: "grid", gridTemplateColumns: "1fr 110px 62px", gap: "4px", alignItems: "center" });
        row.appendChild(document.createElement("span")).textContent = t.path.slice(name.length + 1);
        const slider = row.appendChild(document.createElement("input"));
        const box = row.appendChild(document.createElement("input"));
        Object.assign(slider, { type: "range", min: String(t.min), max: String(t.max), step: String((t.max - t.min) / 300), value: String(t.get()) });
        Object.assign(box, { type: "number", value: String(t.get()), step: "any" });
        box.style.width = "60px";
        slider.oninput = () => { t.set(+(+slider.value).toPrecision(4)); box.value = String(t.get()); };
        box.onchange = () => { t.set(Number(box.value)); slider.value = String(t.get()); };
        box.onkeydown = box.onkeyup = (e) => { if (e.code !== KEY) e.stopPropagation(); }; // typing a number must not drive
      }
    }
    return root;
  }
}
