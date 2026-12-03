import "./ui.css";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import { el, uiRoot } from "./dom";
import { formatClock, heatInfo, type HeatLevel } from "./format";

// In-game HUD. Purely reactive: it only listens to the event bus and never reads game state.
export class Hud implements System {
  readonly runWhenPaused = true;
  private readonly root = el("div", "", "", uiRoot());
  private readonly mode = el("div", "u-val", "STUDENT");
  private readonly clock = el("div", "u-lbl", "");
  private readonly heatLbl = el("div", "u-lbl", "");
  private readonly heatBars = el("div", "u-heat");
  private readonly heatNote = el("div", "u-lbl", "");
  private readonly ring = el("div", "u-ring");
  private readonly toast = el("div", "u-panel u-abs u-toast out");
  private readonly busted = el("div", "u-screen solid u-fade out");
  private toastLeft = 0;
  private offs: Array<() => void> = [];

  constructor(events: EventBus) {
    const box = (css: string, ...kids: HTMLElement[]) => {
      const p = el("div", "u-panel u-abs", "", this.root);
      p.style.cssText = css;
      kids.forEach((k) => p.appendChild(k));
      return p;
    };
    box("top:16px;left:16px", el("div", "u-lbl", "Mode"), this.mode);
    box("top:16px;left:50%;transform:translateX(-50%)", this.clock);
    box("top:16px;right:16px;text-align:right", this.heatLbl, this.heatBars, this.heatNote);
    box("bottom:16px;left:16px", el("div", "u-lbl", "Controls"), el("div", "", "WASD move  Shift sprint  V view  E interact  Esc menu  L log"));
    for (let i = 0; i < 3; i++) el("i", "", "", this.heatBars);

    const ringBox = el("div", "u-abs", "", this.root);
    ringBox.style.cssText = "left:50%;top:46%;transform:translate(-50%,-50%)";
    el("b", "", "E", this.ring);
    ringBox.append(this.ring, el("div", "u-lbl", "Hijacking"));
    ringBox.hidden = true;

    this.toast.style.cssText = "bottom:16px;right:16px;max-width:300px";
    this.root.appendChild(this.toast);
    el("div", "u-busted", "BUSTED", this.busted);
    el("div", "u-lbl", "Scooter returned. Heat cleared.", this.busted);
    this.busted.style.display = "grid";
    this.busted.style.alignContent = "center";
    this.busted.style.justifyItems = "center";
    this.busted.style.setProperty("--fade", `${CONFIG.ui.fadeSec}s`);
    this.root.appendChild(this.busted);

    this.setHeat(0);
    this.clock.textContent = formatClock(CONFIG.time.startHour);
    this.offs.push(
      events.on("modeChanged", ({ mode }) => { this.mode.textContent = mode.toUpperCase(); }),
      events.on("heatChanged", ({ level }) => this.setHeat(level)),
      events.on("timeChanged", ({ hour }) => { this.clock.textContent = formatClock(hour); }),
      events.on("hijackProgress", ({ t }) => {
        ringBox.hidden = !(t > 0);
        this.ring.style.setProperty("--t", String(Math.min(1, t)));
      }),
      events.on("landmarkFound", ({ name }) => this.showToast(name)),
      events.on("busted", () => {
        this.busted.classList.remove("out");
        window.setTimeout(() => this.busted.classList.add("out"), 2500);
      }),
    );
  }

  private setHeat(level: HeatLevel): void {
    const { name, note } = heatInfo(level);
    this.heatLbl.textContent = `Heat ${level} · ${name}`;
    this.heatNote.textContent = note;
    this.heatNote.style.color = level ? "var(--warn)" : "";
    [...this.heatBars.children].forEach((b, i) => {
      b.className = i < level ? (level === 3 ? "hot" : "on") : "";
    });
  }

  private showToast(name: string): void {
    this.toast.replaceChildren(el("div", "u-lbl", "New landmark"), el("div", "u-val", name), el("div", "", "Open the log with L."));
    this.toast.classList.remove("out");
    this.toastLeft = CONFIG.ui.toastSec;
  }

  update(dt: number): void {
    if (this.toastLeft > 0 && (this.toastLeft -= dt) <= 0) this.toast.classList.add("out");
  }

  dispose(): void { this.offs.forEach((f) => f()); this.root.remove(); }
}
