import "./ui.css";
import credits from "../../CREDITS.md?raw";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import { keyLabel } from "../core/input";
import { defaultFun, funSettings, writeSave, type FunSettings, type FunToy, type SaveData } from "../core/save";
import { resolveTier } from "../systems/quality";
import { TIERS, type Tier } from "../systems/qualityMath";
import { el, uiRoot } from "./dom";
import { LANDMARKS } from "./landmarks";

type Screen = "none" | "pause" | "settings" | "log" | "credits";
type Tab = "controls" | "fun" | "display";
const TABS: readonly (readonly [Tab, string])[] = [["controls", "CONTROLS"], ["fun", "FUN MODE"], ["display", "DISPLAY"]];

// Order, copy, and whether each toy has a rebindable key. Ledge grab ignores the master switch.
const TOY_ROWS: readonly { toy: FunToy; name: string; desc: string; hasKey: boolean }[] = [
  { toy: "swing", name: "Web swing", desc: "hold to swing from the building ahead (left click works too)", hasKey: true },
  { toy: "wallRun", name: "Wall run", desc: "hold beside a wall in the air; jump to kick off", hasKey: true },
  { toy: "doubleJump", name: "Double jump", desc: "jump again in the air", hasKey: false },
  { toy: "glider", name: "Glider", desc: "press in the air to open or stow", hasKey: true },
  { toy: "ledgeGrab", name: "Ledge grab", desc: "catch edges automatically; let go with", hasKey: true },
  { toy: "charge", name: "Charge jump", desc: "hold on the ground, release to launch", hasKey: true },
];

// Pure fun-settings edits. Each returns a new object and never mutates its input.
export const applyToggle = (f: FunSettings, what: FunToy | "enabled", on: boolean): FunSettings =>
  what === "enabled" ? { ...f, enabled: on } : { ...f, toys: { ...f.toys, [what]: on } };
export const setKey = (f: FunSettings, toy: FunToy, code: string | null): FunSettings => ({ ...f, keys: { ...f.keys, [toy]: code } });
export const resetKeys = (f: FunSettings): FunSettings => ({ ...f, keys: defaultFun().keys });

// Pause menu, settings, landmark log, credits. Esc opens and backs out, L toggles the log.
export class Menus implements System {
  readonly runWhenPaused = true;
  private lockOpenedAt = -1e9;
  private readonly root = el("div", "u-screen", "", uiRoot());
  private screen: Screen = "none";
  private readonly found: Set<string>;
  private tab: Tab = "controls";
  private stopCapture: (() => void) | null = null;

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
    this.stopCapture?.();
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
      el("div", "u-lbl u-head", "Settings", card);
      const tabs = el("div", "u-tabs", "", card);
      for (const [id, label] of TABS) {
        const t = el("button", "u-tab", label, tabs);
        t.setAttribute("aria-pressed", String(id === this.tab));
        t.onclick = () => { this.tab = id; this.show("settings"); };
      }
      if (this.tab === "controls") {
        this.slider(card, "Look sensitivity", this.save.settings.sensitivity, CONFIG.ui.sensitivityRange, 0.05, (v) => { this.save.settings.sensitivity = v; });
        this.slider(card, "Volume", this.save.settings.volume, CONFIG.ui.volumeRange, 0.05, (v) => { this.save.settings.volume = v; });
        const row = el("div", "u-row", "", card);
        el("span", "", "First person by default", row);
        const cb = el("input", "", "", row);
        cb.type = "checkbox"; cb.checked = this.save.settings.firstPerson;
        cb.onchange = () => { this.save.settings.firstPerson = cb.checked; this.commit(); };
      } else if (this.tab === "display") {
        this.slider(card, "Resolution", this.save.settings.resolution ?? (CONFIG.pixel.enabled ? 1 / CONFIG.pixel.level : 1), CONFIG.ui.resolutionRange, 0.05, (v) => { this.save.settings.resolution = v; });
        const q = el("div", "u-row", "", card);
        el("span", "", "Quality (shadows and crowd apply on reload)", q);
        const sel = el("select", "", "", q);
        for (const t of TIERS) { const o = el("option", "", t, sel); o.value = t; }
        sel.value = resolveTier(this.save.settings.quality);
        sel.onchange = () => { this.save.settings.quality = sel.value as Tier; this.commit(); };
      } else this.funTab(card);
      if (this.tab !== "fun") btn("Back", "pause");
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

  private funTab(card: HTMLElement): void {
    const wrap = el("div", "u-fun", "", card);
    wrap.classList.toggle("off", !funSettings(this.save).enabled);
    const edit = (fn: (f: FunSettings) => FunSettings) => { this.save.settings.fun = fn(funSettings(this.save)); this.commit(); };
    const pill = (parent: HTMLElement, label: string, on: boolean, set: (on: boolean) => void) => {
      const b = el("button", "u-pill", "", parent);
      b.setAttribute("role", "switch"); b.setAttribute("aria-label", label); b.setAttribute("aria-pressed", String(on));
      b.onclick = () => { const next = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(next)); set(next); };
    };
    const head = el("div", "u-fun-head", "", wrap);
    const titles = el("div", "", "", head);
    el("div", "u-val", "FUN MODE", titles);
    el("div", "u-sub", "traversal toys, each with its own switch", titles);
    pill(head, "Fun mode", funSettings(this.save).enabled, (on) => { edit((f) => applyToggle(f, "enabled", on)); wrap.classList.toggle("off", !on); });
    for (const { toy, name, desc, hasKey } of TOY_ROWS) {
      const row = el("div", toy === "ledgeGrab" ? "u-row u-toy always" : "u-row u-toy", "", wrap);
      pill(row, name, funSettings(this.save).toys[toy], (on) => edit((f) => applyToggle(f, toy, on)));
      const txt = el("div", "u-toy-txt", "", row);
      el("b", "", name, txt);
      el("div", "u-sub", desc, txt);
      if (!hasKey) continue;
      const cur = () => keyLabel(funSettings(this.save).keys[toy] ?? "");
      const kb = el("button", "u-kbd u-keybtn", cur(), row);
      kb.onclick = () => this.capture(kb, (code) => edit((f) => setKey(f, toy, code)), cur);
    }
    const foot = el("div", "u-foot", "", wrap);
    el("button", "u-btn", "RESET KEYS", foot).onclick = () => { edit(resetKeys); this.show("settings"); };
    el("button", "u-btn", "RESUME", foot).onclick = () => { this.show("none"); void this.canvas.requestPointerLock(); };
  }

  // Capture-phase listeners swallow the next key or left click so Esc and L never reach the menu handler.
  private capture(kb: HTMLElement, done: (code: string) => void, current: () => string): void {
    this.stopCapture?.();
    kb.textContent = "press a key";
    const swallow = (e: Event) => { e.preventDefault(); e.stopPropagation(); };
    const off = () => { window.removeEventListener("keydown", onKey, true); window.removeEventListener("mousedown", onMouse, true); this.stopCapture = null; };
    const onKey = (e: KeyboardEvent) => {
      swallow(e); off();
      if (e.code === "Escape") kb.textContent = current(); else { done(e.code); this.show("settings"); }
    };
    const onMouse = (e: MouseEvent) => {
      if (e.button !== 0) return;
      swallow(e); off();
      window.addEventListener("click", swallow, { capture: true, once: true }); // eat the click that follows this mousedown
      done("Mouse0"); this.show("settings");
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("mousedown", onMouse, true);
    this.stopCapture = off; // show() calls this, so leaving the screen mid-capture never leaks listeners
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
