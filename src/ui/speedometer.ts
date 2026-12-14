import { CONFIG } from "../core/config";
import type { CarState } from "../vehicles/carPhysics";
import { el, uiRoot } from "./dom";

const SP = CONFIG.speedo, CP = CONFIG.carPhysics;

export interface SpeedoReadout { mph: number; gear: string; rpm: number; red: boolean }

/** Pure: what the speedometer shows for a car state. Speed is over the ground, sideways slide included. rpm is 0..1 of the dial. */
export function speedoReadout(s: Pick<CarState, "vLong" | "vLat" | "gear" | "rpm">): SpeedoReadout {
  const mph = Math.round(Math.hypot(s.vLong, s.vLat) * SP.mph);
  return { mph, gear: s.gear === 0 ? "R" : String(s.gear), rpm: Math.min(1, Math.max(0, s.rpm / SP.maxRpm)), red: s.rpm >= CP.shiftUpRpm };
}

/** Small speedometer at the bottom of the screen while the player drives a car: mph, gear, and an rpm bar. */
export class Speedometer {
  private readonly root: HTMLElement;
  private readonly num: HTMLElement;
  private readonly gear: HTMLElement;
  private readonly bar: HTMLElement;
  private last = "";

  constructor(private readonly car: () => Readonly<CarState> | null) {
    this.root = el("div", "u-speedo", "", uiRoot());
    this.root.hidden = true;
    const row = el("div", "u-speedo-row", "", this.root);
    this.num = el("b", "u-speedo-num", "0", row);
    el("span", "u-speedo-unit", "MPH", row);
    this.gear = el("span", "u-speedo-gear", "1", row);
    const track = el("div", "u-speedo-rpm", "", this.root);
    this.bar = el("i", "", "", track);
  }

  update(): void {
    const s = this.car();
    this.root.hidden = s === null;
    if (!s) return;
    const r = speedoReadout(s);
    const key = `${r.mph}|${r.gear}|${r.rpm.toFixed(2)}|${r.red}`;
    if (key === this.last) return; // only touch the DOM when something shows a change
    this.last = key;
    this.num.textContent = String(r.mph);
    this.gear.textContent = r.gear;
    this.bar.style.width = `${(r.rpm * 100).toFixed(0)}%`;
    this.root.classList.toggle("red", r.red);
  }
}
