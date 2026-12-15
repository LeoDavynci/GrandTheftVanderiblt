import { CONFIG } from "../core/config";
import { el, uiRoot } from "./dom";

const D = CONFIG.drone;

export interface DroneReadout { alt: number; vs: number; gs: number; dist: number; rssi: number; battery: number; clock: string }

/** Pure: the numbers on the drone feed. alt in m above ground, vs in m/s, gs in km/h, dist from the pilot in m. */
export function droneReadout(s: { vx: number; vy: number; vz: number }, alt: number, dist: number, flightSec: number): DroneReadout {
  const f = Math.floor((flightSec % 1) * 30), sec = Math.floor(flightSec) % 60, min = Math.floor(flightSec / 60);
  const two = (n: number) => String(n).padStart(2, "0");
  return {
    alt, vs: s.vy, gs: Math.hypot(s.vx, s.vz) * 3.6, dist,
    rssi: Math.round(-45 - (dist / D.range) * 40), // weaker the farther from the pilot
    battery: Math.max(1, Math.round(100 - (flightSec / D.batterySec) * 99)),
    clock: `${two(min)}:${two(sec)}:${two(f)}`,
  };
}

/** 0..1 amount of static for a distance from the pilot: none until staticStart, full at range. */
export function staticLevel(dist: number): number {
  const t = Math.min(1, Math.max(0, (dist - D.staticStart) / (D.range - D.staticStart)));
  return t * t * (3 - 2 * t);
}

/** FPV recorder overlay for drone mode: corner brackets, telemetry, a crosshair, scanlines and a flickering static layer. */
export class DroneHud {
  private readonly root: HTMLElement;
  private readonly noise: HTMLCanvasElement;
  private readonly t: Record<"rssi" | "clock" | "gps" | "bat" | "vs" | "alt" | "dist" | "gs", HTMLElement>;
  private readonly batFill: HTMLElement;
  private noiseT = 0;
  private readonly lost: HTMLElement;

  constructor() {
    this.root = el("div", "u-dronehud", "", uiRoot());
    this.root.hidden = true;
    this.noise = el("canvas", "u-dh-noise", "", this.root);
    this.noise.width = this.noise.height = 160;
    el("div", "u-dh-scan", "", this.root);
    el("div", "u-dh-vig", "", this.root);
    this.lost = el("div", "u-dh-lost", "LOST CONNECTION", this.root);
    this.lost.hidden = true;
    for (const c of ["tl", "tr", "bl", "br"]) el("div", `u-dh-corner ${c}`, "", this.root);
    el("div", "u-dh-exit", "PRESS ESC TO LEAVE THE DRONE VIEW", this.root);
    const rec = el("div", "u-dh-rec", "", this.root); el("i", "", "", rec); el("span", "", "REC", rec);
    const cell = (cls: string, label: string): HTMLElement => { const d = el("div", `u-dh-t ${cls}`, "", this.root); return el("span", "", label, d); };
    const bat = el("div", "u-dh-t bat", "", this.root);
    el("span", "", "BAT:", bat);
    const batNum = el("span", "", "", bat);
    const cellBox = el("b", "u-dh-cell", "", bat);
    this.batFill = el("i", "", "", cellBox);
    this.t = { rssi: cell("rssi", ""), clock: cell("clock", ""), gps: cell("gps", ""), bat: batNum, vs: cell("vs", ""), alt: cell("alt", ""), dist: cell("dist", ""), gs: cell("gs", "") };
    el("div", "u-dh-line l", "", this.root); el("div", "u-dh-line r", "", this.root);
    const cross = el("div", "u-dh-cross", "", this.root); el("i", "", "", cross);
  }

  show(on: boolean): void { this.root.hidden = !on; this.lost.hidden = true; this.root.style.setProperty("--dh-static", "0"); document.body.classList.toggle("is-drone", on); } // the FPV feed replaces the minimap and clock

  update(r: DroneReadout, dt: number, lost: boolean): void {
    if (this.root.hidden) return;
    this.t.rssi.textContent = `RSSI: ${r.rssi}dBm`;
    this.t.clock.textContent = r.clock;
    this.t.gps.textContent = "GPS: 14";
    this.t.bat.textContent = ` ${r.battery}% `;
    this.batFill.style.width = `${r.battery}%`;
    this.root.classList.toggle("low", r.battery < 20);
    this.t.vs.textContent = `V.S.: ${r.vs.toFixed(1)}`;
    this.t.alt.textContent = `ALT: ${Math.round(r.alt)}m`;
    this.t.dist.textContent = `DIST: ${Math.round(r.dist)}m`;
    this.t.gs.textContent = `GS: ${Math.round(r.gs)}km/h`;
    this.noiseT += dt;
    const level = staticLevel(r.dist);
    this.root.style.setProperty("--dh-static", level.toFixed(3));
    this.lost.hidden = !lost;
    if (this.noiseT > 1 / 15) { this.noiseT = 0; this.drawNoise(level); }
  }

  /** Static grain, denser and brighter as the level rises, drawn at staticScale of its full strength. */
  private drawNoise(level: number): void {
    const g = this.noise.getContext("2d")!, n = this.noise.width, img = g.createImageData(n, n);
    for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = (30 + level * 225) * D.staticScale; }
    g.putImageData(img, 0, 0);
  }
}
