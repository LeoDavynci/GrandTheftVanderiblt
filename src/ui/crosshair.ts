import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { el, uiRoot } from "./dom";

export interface WebMarker { x: number; y: number; kind: "zip" | "swing"; best: boolean }

// Web aiming while pointer-locked and the swing toy is usable: a center dot, a bracketed scan window, and markers on
// whatever the web can reach inside it. A circle boosts toward the point, a diamond swings from it.
export class Crosshair implements System {
  private readonly root = el("div", "u-aim", "", uiRoot());
  private readonly dot = el("div", "u-cross", "", this.root);
  private readonly win = el("div", "u-scan", "", this.root);
  private readonly pool: HTMLElement[] = [];

  constructor(private aim: () => "off" | "miss" | "hit", private markers: () => readonly WebMarker[]) {
    const K = CONFIG.funMode.swing.scan;
    this.win.style.width = `${K.winW * 100}%`;
    this.win.style.height = `${K.winH * 100}%`;
    this.root.hidden = true;
  }

  update(): void {
    const a = document.pointerLockElement ? this.aim() : "off";
    this.root.hidden = a === "off";
    if (a === "off") return;
    this.dot.classList.toggle("hit", a === "hit");
    const list = this.markers();
    while (this.pool.length < list.length) this.pool.push(el("div", "u-mk", "", this.root));
    this.pool.forEach((m, i) => {
      const w = list[i];
      m.hidden = !w;
      if (!w) return;
      m.className = `u-mk ${w.kind}${w.best ? " best" : ""}`;
      m.style.left = `${w.x * 100}%`;
      m.style.top = `${w.y * 100}%`;
    });
  }
}
