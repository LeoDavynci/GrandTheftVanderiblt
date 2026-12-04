import "./ui.css";
import credits from "../../CREDITS.md?raw";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import { writeSave, type SaveData } from "../core/save";
import { resolveTier } from "../systems/quality";
import { TIERS, type Tier } from "../systems/qualityMath";
import { el, uiRoot } from "./dom";
import { LANDMARKS } from "./landmarks";

type Screen = "none" | "pause" | "settings" | "log" | "credits";

// Pause menu, settings, landmark log, credits. Esc opens and backs out, L toggles the log.
export class Menus implements System {
  readonly runWhenPaused = true;
  private lockOpenedAt = -1e9;
  private readonly root = el("div", "u-screen", "", uiRoot());
  private screen: Screen = "none";
  private readonly found: Set<string>;

  constructor(private readonly events: EventBus, private readonly save: SaveData, private readonly canvas: HTMLCanvasElement) {
    this.found = new Set(save.discovered);
    this.root.hidden = true;
    events.on("landmarkFound", ({ id }) => {
      if (this.found.has(id)) return;
      this.found.add(id);
      save.discovered = [...this.found];
      writeSave(save);
      if (this.screen === "log") this.show("log");
    });
    // Browsers swallow Esc while pointer-locked and just release the lock, so open the pause menu on release.
    document.addEventListener("pointerlockchange", () => {
      if (!document.pointerLockElement && this.screen === "none") { this.lockOpenedAt = performance.now(); this.show("pause"); }
    });
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (e.code === "Escape" && performance.now() - this.lockOpenedAt < 100) return; // same Esc press already handled
      if (e.code === "Escape") this.show(this.screen === "none" ? "pause" : this.screen === "pause" ? "none" : "pause");
      else if (e.code === "KeyL") this.show(this.screen === "log" ? "none" : "log");
    });
  }

  get paused(): boolean { return this.screen !== "none"; }

  private show(next: Screen): void {
    const was = this.paused;
    this.screen = next;
    this.root.hidden = next === "none";
    this.root.replaceChildren();
    if (next !== "none") this.root.appendChild(this.build(next));
    if (was !== this.paused) this.events.emit("pauseChanged", { paused: this.paused });
  }

  private build(s: Exclude<Screen, "none">): HTMLElement {
    const card = el("div", "u-panel u-card");
    const btn = (text: string, to: Screen) => {
      const b = el("button", "u-btn", text, card);
      b.onclick = () => this.show(to);
      return b;
    };
    if (s === "pause") {
      el("div", "u-lbl", "Paused", card);
      const resume = btn("Resume", "none");
      resume.autofocus = true;
      resume.addEventListener("click", () => void this.canvas.requestPointerLock()); // click is the user gesture it needs
      btn("Landmark log", "log"); btn("Settings", "settings"); btn("Credits", "credits");
      el("div", "u-lbl", "Esc to resume", card).style.marginTop = "12px";
    } else if (s === "settings") {
      el("div", "u-lbl", "Settings", card);
      this.slider(card, "Look sensitivity", this.save.settings.sensitivity, CONFIG.ui.sensitivityRange, 0.05, (v) => { this.save.settings.sensitivity = v; });
      this.slider(card, "Volume", this.save.settings.volume, CONFIG.ui.volumeRange, 0.05, (v) => { this.save.settings.volume = v; });
      this.slider(card, "Resolution", this.save.settings.resolution ?? (CONFIG.pixel.enabled ? 1 / CONFIG.pixel.level : 1), CONFIG.ui.resolutionRange, 0.05, (v) => { this.save.settings.resolution = v; });
      const row = el("div", "u-row", "", card);
      el("span", "", "First person by default", row);
      const cb = el("input", "", "", row);
      cb.type = "checkbox"; cb.checked = this.save.settings.firstPerson;
      cb.onchange = () => { this.save.settings.firstPerson = cb.checked; this.commit(); };
      const q = el("div", "u-row", "", card);
      el("span", "", "Quality (shadows and crowd apply on reload)", q);
      const sel = el("select", "", "", q);
      for (const t of TIERS) { const o = el("option", "", t, sel); o.value = t; }
      sel.value = resolveTier(this.save.settings.quality);
      sel.onchange = () => { this.save.settings.quality = sel.value as Tier; this.commit(); };
      btn("Back", "pause");
    } else if (s === "log") {
      el("div", "u-lbl", `Landmark log · ${this.found.size} / ${LANDMARKS.length}`, card);
      for (const l of LANDMARKS) {
        const got = this.found.has(l.id);
        const row = el("div", "u-row", "", card);
        const left = el("div", "", "", row);
        el("div", "u-val", got ? l.name : "???", left);
        if (got && l.fact) el("div", "", l.fact, left);
        el("span", got ? "u-found" : "u-lost", got ? "Found" : "Undiscovered", row);
      }
      btn("Back", "pause");
    } else {
      el("div", "u-lbl", "Credits", card);
      el("div", "u-credits", credits, card);
      btn("Back", "pause");
    }
    return card;
  }

  private slider(card: HTMLElement, label: string, value: number, range: readonly number[], step: number, set: (v: number) => void): void {
    const row = el("div", "u-row", "", card);
    el("span", "", label, row);
    const input = el("input", "", "", row);
    input.type = "range"; input.min = String(range[0]); input.max = String(range[1]); input.step = String(step);
    input.value = String(value);
    input.oninput = () => { set(Number(input.value)); this.commit(); };
  }

  private commit(): void {
    writeSave(this.save);
    this.events.emit("settingsChanged", { ...this.save.settings });
  }

  update(): void {}
}
