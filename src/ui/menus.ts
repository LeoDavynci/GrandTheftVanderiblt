import { MIX_KEYS, MIX_LABELS, mixLevel } from "../core/mixer";
import "./ui.css";
import credits from "../../CREDITS.md?raw";
import { CONFIG } from "../core/config";
import { formatClock } from "./format";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import { keyLabel } from "../core/input";
import { defaultFun, funSettings, writeSave, type FunSettings, type FunToy, type SaveData } from "../core/save";
import { SQUIRREL_BUILDS } from "../world/squirrelMesh";
import { defaultLook, LOOK_FIELDS, LOOK_TOGGLES, normalizeLook, type Look, type RGB } from "../player/character";
import { resolveTier } from "../systems/quality";
import { TIERS, type Tier } from "../systems/qualityMath";
import { el, uiRoot } from "./dom";
import { allLandmarks } from "./landmarks";
import { isFull } from "../net/lobby";
import { NAME_MAX, tidyName } from "../net/protocol";
import type { OtherPlayer } from "./mapMath";
import { buildWorldMap, type MapData, type MapPick, type MapPose } from "./mapView";

type Screen = "none" | "title" | "settings" | "map" | "character" | "log" | "credits";
type Tab = "controls" | "fun" | "graphics" | "sound" | "world";
const TABS: readonly (readonly [Tab, string])[] = [["controls", "CONTROLS"], ["fun", "FUN MODE"], ["graphics", "GRAPHICS"], ["sound", "SOUND"], ["world", "WORLD"]];

// What the menus need from the rest of the game. main.ts supplies it so the menus never import the walker.
export interface MenuHost {
  teleport(x: number, z: number): string | null; // null on success, else why not
  backdrop(on: boolean): void; // title screen camera
  front(on: boolean): void; // character screen camera
  orbit(turn: number, tip: number, zoom: number, panX: number, panY: number): void;
  look(l: Look): void;
  multiplayer: { online(): boolean; lobby(): Promise<{ online: number; max: number } | null>; join(name: string): void; leave(): void }; // lobby: how full the room is, null when the server cannot be reached
  squirrel(build: number | null): void; // play as a squirrel of this build, or null for the student
  map(): { data: MapData; available: ReadonlySet<string> } | null; // null until the world has loaded
  pose(): MapPose;
  others(): readonly OtherPlayer[]; // other players in the room, for the map
  weather: { get(): string | null; set(k: string | null): void }; // null is the automatic schedule
  time: { hour(): number; set(h: number): void; frozen(): boolean; setFrozen(on: boolean): void };
}

// Fixed bindings shown on the Controls tab. Fun mode keys are rebindable on their own tab.
const KEYS: readonly (readonly [string, readonly (readonly [string, string])[]])[] = [
  ["Move", [["Forward", "W"], ["Back", "S"], ["Left", "A"], ["Right", "D"], ["Sprint", "L Shift"], ["Jump", "Space"], ...(CONFIG.features.flight ? [["Fly (C goes down)", "Space twice"] as const] : []), ["Slide", "X"], ["Zoom (hold, wheel adjusts)", "C"], ["Punch (near someone)", "Left click"], ["Drift (in a car)", "Space"], ["Reset if stuck", "K"]]],
  ["Get around", [["Door, ride, car, or helicopter", "E"], ["Call your bike", "B"], ["Honk (in a car)", "N"], ["Drone", "P"], ["Missile (in drone)", "Left click"], ["First person", "V"]]],
  ["World", [["Open map", "M"], ["Landmark log", "L"]]],
];

// Order, copy, and whether each toy has a rebindable key. Ledge grab ignores the master switch.
const TOY_ROWS: readonly { toy: FunToy; name: string; desc: string; hasKey: boolean }[] = [
  { toy: "swing", name: "Web swing", desc: "hold on a diamond to swing, release to coast. Circles zip you forward. Left click works too.", hasKey: true },
  { toy: "wallRun", name: "Wall run", desc: "hold beside a wall in the air; jump to kick off", hasKey: true },
  { toy: "doubleJump", name: "Double jump", desc: "jump again in the air", hasKey: false },
  { toy: "glider", name: "Glider", desc: "press in the air to open or stow", hasKey: true },
  { toy: "charge", name: "Charge jump", desc: "hold on the ground, release to launch", hasKey: true },
];

const css = (c: RGB): string => `rgb(${c.map((v) => Math.round(v * 255)).join(",")})`;

// Pure fun-settings edits. Each returns a new object and never mutates its input.
export const applyToggle = (f: FunSettings, what: FunToy | "enabled", on: boolean): FunSettings =>
  what === "enabled" ? { ...f, enabled: on } : { ...f, toys: { ...f.toys, [what]: on } };
export const setKey = (f: FunSettings, toy: FunToy, code: string | null): FunSettings => ({ ...f, keys: { ...f.keys, [toy]: code } });
export const resetKeys = (f: FunSettings): FunSettings => ({ ...f, keys: defaultFun().keys });

// Title screen, settings panel, map, character screen, landmark log, credits. Esc opens and backs out, L toggles the log, M the map.
export class Menus implements System {
  readonly runWhenPaused = true;
  private lockOpenedAt = -1e9;
  private readonly root = el("div", "u-screen", "", uiRoot());
  private screen: Screen = "none";
  private back: Screen = "settings"; // where sub screens return to
  private inTitle = true; // the title and its sub screens leave the world running behind them
  private readonly found: Set<string>;
  private tab: Tab = "controls";
  private stopCapture: (() => void) | null = null;
  private look: Look;

  constructor(private readonly events: EventBus, private readonly save: SaveData, private readonly canvas: HTMLCanvasElement, private readonly host: MenuHost) {
    this.found = new Set(save.discovered);
    this.look = { ...normalizeLook(save.look), build: defaultLook().build };
    this.root.hidden = true;
    document.body.classList.add("is-title"); // keep the HUD off until the title is dismissed, loading screen included
    host.backdrop(true);
    host.look(this.look);
    // The title waits for the loading screen so it never covers the progress bar.
    events.on("loadProgress", ({ done, total }) => { if (total > 0 && done >= total && this.screen === "none" && this.inTitle) this.show("title"); });
    events.on("openScreen", ({ screen }) => { if (this.screen === "none") this.show(screen); else if (screen === "settings" && this.screen === "settings") this.resume(); });
    // A click anywhere outside the settings panel (the game view, the gear) resumes.
    this.root.addEventListener("click", (e) => { if (this.screen === "settings" && e.target === this.root) this.resume(); });
    // Character screen camera: drags and scrolls on the world beside the panel move around the avatar.
    const world = (e: Event) => this.screen === "character" && e.target === this.root;
    this.root.addEventListener("pointerdown", (e) => { if (world(e)) this.root.setPointerCapture(e.pointerId); });
    this.root.addEventListener("pointermove", (e) => {
      if (!world(e) || !this.root.hasPointerCapture(e.pointerId)) return;
      if (e.buttons & 2 || e.shiftKey) this.host.orbit(0, 0, 1, -e.movementX * 0.004, e.movementY * 0.004);
      else this.host.orbit(e.movementX * 0.008, e.movementY * 0.006, 1, 0, 0);
    });
    this.root.addEventListener("wheel", (e) => { if (world(e)) { e.preventDefault(); this.host.orbit(0, 0, Math.exp(e.deltaY * 0.001), 0, 0); } }, { passive: false });
    this.root.addEventListener("contextmenu", (e) => { if (world(e)) e.preventDefault(); });
    events.on("landmarkFound", ({ id }) => {
      if (this.found.has(id)) return;
      this.found.add(id);
      save.discovered = [...this.found];
      writeSave(save);
      if (this.screen === "log") this.show("log");
    });
    // Browsers swallow Esc while pointer-locked and just release the lock, so open settings on release.
    document.addEventListener("pointerlockchange", () => {
      if (!document.pointerLockElement && this.screen === "none") { this.lockOpenedAt = performance.now(); this.show("settings"); }
    });
    window.addEventListener("keydown", (e) => {
      if (e.repeat || this.screen === "title" || (this.inTitle && this.screen === "none")) return;
      if (e.code === "Escape" && performance.now() - this.lockOpenedAt < 100) return; // same Esc press already handled
      if (e.code === "Escape") this.show(this.screen === "none" ? "settings" : this.screen === "settings" ? "none" : this.back);
      else if (this.inTitle) return; // L and M only work in the world
      else if (e.code === "KeyL") this.show(this.screen === "log" ? "none" : "log");
      else if (e.code === "KeyM") this.show(this.screen === "map" ? "none" : "map");
    });
  }

  // The settings panel leaves the world running; the full screen panels (map, character, log, credits) freeze it.
  get paused(): boolean { return this.screen !== "none" && this.screen !== "settings" && !this.inTitle; }

  private show(next: Screen): void {
    const was = this.paused;
    this.stopCapture?.();
    const sub = (x: Screen) => x === "map" || x === "character" || x === "log" || x === "credits";
    if (sub(next) && !sub(this.screen)) this.back = this.inTitle ? "title" : "settings"; // remember where Back goes
    if (next !== "none" && document.pointerLockElement) document.exitPointerLock(); // M and L do not release the lock like Esc does, so the cursor stayed hidden
    this.screen = next;
    this.root.hidden = next === "none";
    this.root.className = `u-screen s-${next}${next === "title" ? " loading-menu-title-fit" : ""}`;
    document.body.classList.toggle("is-title", this.inTitle && next !== "none");
    this.root.replaceChildren();
    if (next !== "none") this.root.appendChild(this.build(next));
    this.events.emit("screenChanged", { screen: next });
    if (was !== this.paused) this.events.emit("pauseChanged", { paused: this.paused });
  }

  private resume(): void {
    this.show("none");
    void this.canvas.requestPointerLock();
  }

  // Leaves the title for the world. Called from a click, which is the gesture pointer lock needs.
  private play(): void {
    this.inTitle = false;
    this.host.backdrop(false);
    this.show("none");
    void this.canvas.requestPointerLock();
  }

  private btn(parent: HTMLElement, text: string, on: () => void, cls = ""): HTMLButtonElement {
    const b = el("button", `u-btn ${cls}`.trim(), text, parent);
    b.onclick = on;
    return b;
  }

  private build(s: Exclude<Screen, "none">): HTMLElement {
    if (s === "title") return this.titleScreen();
    if (s === "settings") return this.settingsPanel();
    if (s === "map") return this.mapScreen();
    if (s === "character") return this.characterScreen();
    const card = el("div", s === "log" ? "u-panel u-card u-logcard" : "u-panel u-card");
    if (s === "log") {
      const list = allLandmarks();
      el("div", "u-lbl u-head", `Landmark log · ${list.filter((l) => this.found.has(l.id)).length} / ${list.length}`, card);
      el("div", "u-sub", `Golden squirrels · ${this.save.goldenSquirrels?.length ?? 0} / ${CONFIG.goldenSquirrels.count}`, card);
      const rows = el("div", "u-body u-loglist", "", card); // scrolls, so the BACK button stays on screen
      for (const l of list) {
        const got = this.found.has(l.id);
        const row = el("div", "u-row", "", rows);
        const left = el("div", "", "", row);
        el("div", "u-val", got ? l.name : "???", left);
        if (got && l.fact) el("div", "u-sub", l.fact, left);
        el("span", got ? "u-found" : "u-lost", got ? "Found" : "Undiscovered", row);
      }
    } else {
      el("div", "u-lbl u-head", "Credits", card);
      el("div", "u-credits", credits, card);
    }
    this.btn(card, "BACK", () => this.show(this.back));
    return card;
  }

  private titleScreen(): HTMLElement {
    const box = el("div", "u-title-box");
    const mid = el("div", "u-title-mid", "", box);
    el("h1", "u-title", "Vanderbilt Simulator", mid);
    const menu = el("div", "u-menu", "", mid);
    this.btn(menu, "SINGLEPLAYER", () => { this.host.multiplayer.leave(); this.host.squirrel(null); this.play(); }, "primary");
    this.multiplayerButton(menu);
    this.btn(menu, "PLAY AS SQUIRREL", () => { this.host.multiplayer.leave(); this.host.squirrel(Math.floor(Math.random() * SQUIRREL_BUILDS.length)); this.play(); });
    this.btn(menu, "CUSTOMIZE CHARACTER", () => { this.host.squirrel(null); this.host.front(true); this.show("character"); });
    el("div", "u-credit", "© OpenStreetMap contributors · Not affiliated with Vanderbilt University", box);
    return box;
  }

  /** Joins the lobby. Shows how many are online, and is switched off (singleplayer stays) when the lobby is full or unreachable. */
  private multiplayerButton(menu: HTMLElement): void {
    let open = false;
    const b = this.btn(menu, "MULTIPLAYER · CHECKING", () => { if (open) this.nameForm(menu); });
    b.disabled = true;
    const poll = async (): Promise<void> => {
      const s = await this.host.multiplayer.lobby();
      if (!b.isConnected) return; // the title screen was left: stop asking
      open = !!s && !isFull(s);
      b.disabled = !open;
      b.textContent = !s ? "MULTIPLAYER · OFFLINE" : isFull(s) ? `MULTIPLAYER · FULL ${s.online}/${s.max}` : `MULTIPLAYER · ${s.online} ONLINE`;
      setTimeout(() => void poll(), CONFIG.net.statusPollSec * 1000);
    };
    void poll();
  }

  /** Joining the lobby asks for a name first, filled in with the one saved from last time. */
  private nameForm(menu: HTMLElement): void {
    menu.replaceChildren();
    el("div", "u-lbl", "CHOOSE A NAME", menu);
    const input = el("input", "u-name", "", menu);
    input.maxLength = NAME_MAX; input.placeholder = "Your name"; input.value = tidyName(this.save.name); input.setAttribute("aria-label", "Name");
    const go = this.btn(menu, "JOIN", () => {
      const name = tidyName(input.value);
      if (!name) return;
      this.save.name = name;
      writeSave(this.save);
      this.host.multiplayer.join(name);
      this.host.squirrel(null);
      this.play();
    }, "primary");
    const check = (): void => { go.disabled = !tidyName(input.value); };
    input.oninput = check;
    input.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter" && !go.disabled) go.click(); };
    check();
    this.btn(menu, "BACK", () => this.show("title"));
    input.focus();
  }

  private settingsPanel(): HTMLElement {
    const card = el("div", "u-panel u-side");
    card.style.setProperty("--panel-w", `${CONFIG.ui.settingsPanelPx}px`);
    const head = el("div", "u-headrow", "", card);
    el("div", "u-lbl u-head", this.save.name?.trim() ? `SETTINGS · ${this.save.name.trim()}` : "SETTINGS", head);
    const credit = el("button", "u-link", "CREDITS", head);
    credit.onclick = () => this.show("credits");
    const tabs = el("div", "u-tabs", "", card);
    for (const [id, label] of TABS) {
      const t = el("button", "u-tab", label, tabs);
      t.setAttribute("aria-pressed", String(id === this.tab));
      t.onclick = () => { this.tab = id; this.show("settings"); };
    }
    const body = el("div", "u-body", "", card);
    if (this.tab === "controls") this.controlsTab(body);
    else if (this.tab === "graphics") this.graphicsTab(body);
    else if (this.tab === "sound") this.soundTab(body);
    else if (this.tab === "world") this.worldTab(body);
    else this.funTab(body);
    const foot = el("div", "u-foot", "", card);
    this.btn(foot, "CHARACTER", () => { this.host.squirrel(null); this.host.front(true); this.show("character"); });
    this.btn(foot, "LANDMARKS", () => this.show("log"));
    this.btn(foot, "MAP", () => this.show("map"));
    this.btn(foot, "MAIN MENU", () => { this.host.multiplayer.leave(); this.inTitle = true; this.host.backdrop(true); this.show("title"); });
    this.btn(foot, "RESUME", () => this.resume(), "primary wide"); // the click is the user gesture pointer lock needs
    return card;
  }

  private controlsTab(body: HTMLElement): void {
    this.slider(body, "Look sensitivity", this.save.settings.sensitivity, CONFIG.ui.sensitivityRange, 0.05, (v) => { this.save.settings.sensitivity = v; });
    this.slider(body, "Field of view", this.save.settings.fov ?? CONFIG.camera.fovThirdDeg, CONFIG.ui.fovRange, 1, (v) => { this.save.settings.fov = v; });
    const sf = el("div", "u-krow", "", body); el("span", "", "Widen view with speed", sf);
    this.pill(sf, "Widen view with speed", this.save.settings.speedFov !== false, (v) => { this.save.settings.speedFov = v; this.commit(); });
    for (const [title, rows] of KEYS) {
      el("div", "u-lbl u-sect", title, body);
      for (const [name, key] of rows) { const r = el("div", "u-krow", "", body); el("span", "", name, r); el("span", "u-kbd", key, r); }
    }
  }

  private soundTab(body: HTMLElement): void {
    this.slider(body, "Master volume", this.save.settings.volume, CONFIG.ui.volumeRange, 0.05, (v) => { this.save.settings.volume = v; });
    el("div", "u-lbl u-sect", "MIXER", body);
    for (const k of MIX_KEYS) {
      this.slider(body, MIX_LABELS[k], mixLevel(this.save.settings.mix, k), CONFIG.ui.volumeRange, 0.05, (v) => { this.save.settings.mix = { ...this.save.settings.mix, [k]: v }; });
    }
    el("div", "u-sub", "Each slider scales the master volume.", body);
  }

  private graphicsTab(body: HTMLElement): void {
    const sel = (label: string, opts: readonly (readonly [string, string])[], value: string, set: (v: string) => void) => {
      const r = el("div", "u-krow", "", body);
      el("span", "", label, r);
      const s = el("select", "u-select", "", r);
      for (const [v, t] of opts) { const o = el("option", "", t, s); o.value = v; }
      s.value = value; s.onchange = () => { set(s.value); this.commit(); };
    };
    sel("View", [["third", "Third person"], ["first", "First person"]], this.save.settings.firstPerson ? "first" : "third", (v) => { this.save.settings.firstPerson = v === "first"; });
    sel("Quality", TIERS.map((t) => [t, t[0]!.toUpperCase() + t.slice(1)] as const), resolveTier(this.save.settings.quality), (v) => { this.save.settings.quality = v as Tier; });
    sel("Render distance", [["1", "Short"], ["2", "Medium"], ["3", "Full"]], String(this.save.settings.renderDistance ?? CONFIG.streaming.loadRadiusChunks), (v) => { this.save.settings.renderDistance = Number(v); });
    this.slider(body, "Resolution", this.save.settings.resolution ?? CONFIG.ui.resolutionDefault, CONFIG.ui.resolutionRange, 0.05, (v) => { this.save.settings.resolution = v; });
    el("div", "u-sub", "Quality: shadows and crowd apply on reload.", body);
  }

  private worldTab(body: HTMLElement): void {
    const row = (label: string, on: boolean, set: (on: boolean) => void) => { const r = el("div", "u-krow", "", body); el("span", "", label, r); this.pill(r, label, on, (v) => { set(v); this.commit(); }); };
    row("Show FPS", this.save.settings.showFps !== false, (v) => { this.save.settings.showFps = v; });
    if (!this.host.multiplayer.online()) { // in a room the clock is shared, so it cannot be changed
      const tr = el("div", "u-row", "", body), tl = el("span", "", `Time of day  ${formatClock(this.host.time.hour())}`, tr), ts = el("input", "", "", tr);
      ts.type = "range"; ts.min = "0"; ts.max = "24"; ts.step = "0.25"; ts.value = String(this.host.time.hour());
      ts.oninput = () => { this.host.time.set(Number(ts.value)); tl.textContent = `Time of day  ${formatClock(this.host.time.hour())}`; };
      const wr = el("div", "u-krow", "", body); el("span", "", "Weather", wr);
      const ws = el("select", "u-select", "", wr);
      for (const [v, t] of [["auto", "Automatic"], ["clear", "Clear"], ["cloudy", "Cloudy"], ["rain", "Rain"], ["fog", "Fog"], ["snow", "Snow"]]) { const o = el("option", "", t!, ws); o.value = v!; }
      ws.value = this.host.weather.get() ?? "auto";
      ws.onchange = () => this.host.weather.set(ws.value === "auto" ? null : ws.value);
      const fr = el("div", "u-krow", "", body); el("span", "", "Freeze time", fr);
      this.pill(fr, "Freeze time", this.host.time.frozen(), (v) => this.host.time.setFrozen(v));
    }
    row("Key hints", this.save.settings.showHints !== false, (v) => { this.save.settings.showHints = v; });
    row("Minimap north-up", this.save.settings.northUp === true, (v) => { this.save.settings.northUp = v; });
  }

  private mapScreen(): HTMLElement {
    const card = el("div", "u-panel u-mapcard");
    const info = this.host.map();
    if (!info) { el("div", "u-sub", "The map is still loading.", card); this.btn(card, "CLOSE", () => this.show(this.back)); return card; }
    let pick: MapPick | null = null;
    const caption = el("div", "u-cap", "Tap the map to drop a marker", card);
    const go = el("button", "u-btn primary", "TELEPORT", card);
    go.disabled = true;
    const view = buildWorldMap(info.data, this.host.pose(), (p, why) => {
      pick = p; go.disabled = !p;
      caption.textContent = p ? (p.label ?? "Marker dropped") : (why ?? "Tap the map to drop a marker");
    }, info.available, () => this.host.others());
    card.insertBefore(view, caption);
    const row = el("div", "u-foot", "", card);
    row.append(go);
    this.btn(row, "CLOSE", () => this.show(this.back));
    go.onclick = () => {
      if (!pick) return;
      const why = this.host.teleport(pick.x, pick.z);
      if (why) { caption.textContent = why; return; }
      if (this.inTitle) this.play(); else { this.show("none"); void this.canvas.requestPointerLock(); }
    };
    return card;
  }

  private characterScreen(): HTMLElement {
    const card = el("div", "u-panel u-side u-char");
    el("div", "u-lbl u-head", "CHARACTER", card);
    el("div", "u-sub", "drag to turn, right drag to pan, scroll to zoom", card);
    const body = el("div", "u-body", "", card);
    el("div", "u-lbl u-sect", "NAME", body);
    const name = el("input", "u-name", "", body);
    name.maxLength = 20; name.placeholder = "Your name"; name.value = this.save.name ?? ""; name.setAttribute("aria-label", "Name");
    name.oninput = () => { this.save.name = name.value; writeSave(this.save); };
    name.onkeydown = name.onkeyup = (e) => e.stopPropagation(); // typing M or L must not open the map or log
    const wear = (patch: Partial<Look>) => {
      this.look = { ...this.look, ...patch };
      this.save.look = this.look; writeSave(this.save); this.host.look(this.look);
    };
    const apply = (patch: Partial<Look>) => {
      wear(patch);
      const top = body.scrollTop;
      this.show("character"); // rebuild so the selected states update
      const next = this.root.querySelector(".u-char .u-body");
      if (next) next.scrollTop = top;
    };
    const seg = (title: string, opts: readonly string[], cur: number, onPick: (i: number) => void) => {
      el("div", "u-lbl u-sect", title.toUpperCase(), body);
      const r = el("div", "u-seg", "", body);
      opts.forEach((t, i) => this.btn(r, t.toUpperCase(), () => onPick(i)).setAttribute("aria-pressed", String(i === cur)));
    };
    // a new body type also swaps to its usual hair length; the hair style row below still overrides it
    for (const t of LOOK_TOGGLES) seg(t.label, t.options, Number(this.look[t.key]), (i) => apply({ female: i === 1, hairStyle: i === 1 ? 3 : 1 }));
    for (const f of LOOK_FIELDS) {
      if (f.key === "heritage" || f.key === "build") continue; // not player choices; they only vary the other students
      if (f.key === "height" || f.key === "skin") {
        const head = el("div", "u-lbl u-sect", "", body), input = el("input", f.colors ? "u-range u-tone" : "u-range", "", body);
        head.textContent = f.label.toUpperCase();
        input.type = "range"; input.min = "0"; input.max = String(f.options.length - 1); input.step = "1";
        input.value = String(this.look[f.key]); input.setAttribute("aria-label", f.label);
        if (f.colors) input.style.background = `linear-gradient(90deg, ${f.colors.map(css).join(", ")})`;
        input.oninput = () => { wear({ [f.key]: Number(input.value) }); }; // no rebuild, or the drag would end
        continue;
      }
      if (!f.colors) { seg(f.label, f.options, this.look[f.key], (i) => apply({ [f.key]: i })); continue; }
      el("div", "u-lbl u-sect", f.label.toUpperCase(), body);
      const r = el("div", "u-swatches", "", body);
      f.colors.forEach((c, i) => {
        const b = el("button", "u-swatch", "", r);
        b.style.background = css(c); b.title = f.options[i]!; b.setAttribute("aria-label", `${f.label}: ${f.options[i]}`); b.setAttribute("aria-pressed", String(i === this.look[f.key]));
        b.onclick = () => apply({ [f.key]: i });
      });
    }
    const foot = el("div", "u-foot", "", card);
    this.btn(foot, "RESET", () => apply(defaultLook()));
    this.btn(foot, "DONE", () => {
      this.host.front(false);
      this.play(); // straight into the game, from the title or from settings
    }, "primary");
    return card;
  }

  private pill(parent: HTMLElement, label: string, on: boolean, set: (on: boolean) => void): void {
    const b = el("button", "u-pill", "", parent);
    b.setAttribute("role", "switch"); b.setAttribute("aria-label", label); b.setAttribute("aria-pressed", String(on));
    b.onclick = () => { const next = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(next)); set(next); };
  }

  private funTab(card: HTMLElement): void {
    const wrap = el("div", "u-fun", "", card);
    wrap.classList.toggle("off", !funSettings(this.save).enabled);
    const edit = (fn: (f: FunSettings) => FunSettings) => { this.save.settings.fun = fn(funSettings(this.save)); this.commit(); };
    const pill = (parent: HTMLElement, label: string, on: boolean, set: (on: boolean) => void) => this.pill(parent, label, on, set);
    const head = el("div", "u-fun-head", "", wrap);
    const titles = el("div", "", "", head);
    const title = el("div", "u-val", "FUN MODE", titles);
    el("span", "u-warn", "might drop fps", title);
    el("div", "u-sub", "traversal toys, each with its own switch", titles);
    pill(head, "Fun mode", funSettings(this.save).enabled, (on) => { edit((f) => applyToggle(f, "enabled", on)); wrap.classList.toggle("off", !on); });
    for (const { toy, name, desc, hasKey } of TOY_ROWS) {
      const row = el("div", "u-row u-toy", "", wrap);
      pill(row, name, funSettings(this.save).toys[toy], (on) => edit((f) => applyToggle(f, toy, on)));
      const txt = el("div", "u-toy-txt", "", row);
      el("b", "", name, txt);
      el("div", "u-sub", desc, txt);
      if (!hasKey) continue;
      const cur = () => keyLabel(funSettings(this.save).keys[toy] ?? "");
      const kb = el("button", "u-kbd u-keybtn", cur(), row);
      kb.onclick = () => this.capture(kb, (code) => edit((f) => setKey(f, toy, code)), cur);
    }
    this.btn(wrap, "RESET KEYS", () => { edit(resetKeys); this.show("settings"); });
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
