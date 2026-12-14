import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import type { CarState } from "../vehicles/carPhysics";
import { driftStep, driftTitle, newDriftState } from "../vehicles/driftScore";
import { el, uiRoot } from "./dom";

const D = CONFIG.carPhysics.driftScore;

/** Comedy drift score popup above the speedometer while sliding a car. */
export class DriftPopup implements System {
  private readonly root = el("div", "u-drift", "", uiRoot());
  private state = newDriftState();
  private last = "";

  constructor(private readonly car: () => Readonly<CarState> | null) {
    this.root.hidden = true;
  }

  update(dt: number): void {
    this.state = driftStep(this.state, this.car(), dt);
    const s = this.state;
    const live = s.score >= D.minShowScore;
    const settled = !live && s.settledScore > 0 && s.settledAge < D.fadeSec;
    if (!live && !settled) {
      if (!this.root.hidden) { this.root.hidden = true; this.last = ""; }
      return;
    }
    const pts = live ? Math.round(s.score) : s.settledScore;
    const title = live ? driftTitle(pts) : s.settledTitle;
    const text = `+${pts} ${title}`;
    const opacity = live ? 1 : Math.max(0, 1 - s.settledAge / D.fadeSec);
    if (text !== this.last) { this.root.textContent = text; this.last = text; }
    this.root.classList.toggle("settled", settled);
    this.root.style.opacity = opacity.toFixed(2);
    this.root.hidden = false;
  }

  dispose(): void { this.root.remove(); }
}
