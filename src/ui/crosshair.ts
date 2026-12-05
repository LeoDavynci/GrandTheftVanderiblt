import type { System } from "../core/game";
import { el, uiRoot } from "./dom";

// Web swing crosshair at screen center. Shown only while pointer-locked and the swing toy is usable; tinted when it points at a valid anchor.
export class Crosshair implements System {
  private readonly dot = el("div", "u-cross", "", uiRoot());

  constructor(private aim: () => "off" | "miss" | "hit") {
    this.dot.hidden = true;
  }

  update(): void {
    const a = document.pointerLockElement ? this.aim() : "off";
    this.dot.hidden = a === "off";
    this.dot.classList.toggle("hit", a === "hit");
  }
}
