import "./ui.css";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import { el, uiRoot } from "./dom";
import { formatClock } from "./format";

// In-game HUD. Purely reactive: it only listens to the event bus and never reads game state.
export class Hud implements System {
  readonly runWhenPaused = true;
  private readonly root = el("div", "", "", uiRoot());
  private readonly mode = el("div", "u-val", "STUDENT");
  private readonly clock = el("div", "u-lbl", "");
  private readonly status = el("div", "u-lbl", "");
  private readonly ring = el("div", "u-ring");
  private readonly toast = el("div", "u-panel u-abs u-toast out");
  private toastLeft = 0;
  private readonly fps = el("div", "u-val", "-- fps");
  private fpsAvg = 60;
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
    const statusBox = box("top:64px;left:50%;transform:translateX(-50%)", this.status);
    statusBox.hidden = true;
    box("bottom:16px;left:16px", el("div", "u-lbl", "Controls"), el("div", "", "WASD move  Shift sprint  V view  B door  E ride  C slide  T speedrun  G hunt  H snowballs  Esc menu  L log"));
    box("bottom:16px;right:16px", this.fps);
    const doorHint = box("bottom:72px;left:50%;transform:translateX(-50%)", el("div", "u-lbl"));
    doorHint.hidden = true;

    const ringBox = el("div", "u-abs", "", this.root);
    ringBox.style.cssText = "left:50%;top:46%;transform:translate(-50%,-50%)";
    el("b", "", "E", this.ring);
    ringBox.append(this.ring, el("div", "u-lbl", "Hijacking"));
    ringBox.hidden = true;

    this.toast.style.cssText = "bottom:72px;right:16px;max-width:300px";
    this.root.appendChild(this.toast);

    this.clock.textContent = formatClock(CONFIG.time.startHour);
    this.offs.push(
      events.on("modeChanged", ({ mode }) => { this.mode.textContent = mode.toUpperCase(); }),
      events.on("timeChanged", ({ hour }) => { this.clock.textContent = formatClock(hour); }),
      events.on("hijackProgress", ({ t }) => {
        ringBox.hidden = !(t > 0);
        this.ring.style.setProperty("--t", String(Math.min(1, t)));
      }),
      events.on("landmarkFound", ({ name }) => this.showToast("New landmark", name, "Open the log with L.")),
      events.on("toast", ({ title, body }) => this.showToast(title, body, "")),
      events.on("modeStatus", ({ text }) => { this.status.textContent = text; statusBox.hidden = text === ""; }),
      events.on("doorPrompt", ({ text }) => { doorHint.firstElementChild!.textContent = text; doorHint.hidden = !text; }),
    );
  }

  private showToast(title: string, body: string, hint: string): void {
    this.toast.replaceChildren(el("div", "u-lbl", title), el("div", "u-val", body), el("div", "", hint));
    this.toast.classList.remove("out");
    this.toastLeft = CONFIG.ui.toastSec;
  }

  update(dt: number): void {
    if (dt > 0) { this.fpsAvg += (1 / dt - this.fpsAvg) * 0.05; this.fps.textContent = `${Math.round(this.fpsAvg)} fps`; } // smoothed so the number is readable
    if (this.toastLeft > 0 && (this.toastLeft -= dt) <= 0) this.toast.classList.add("out");
  }

  dispose(): void { this.offs.forEach((f) => f()); this.root.remove(); }
}
