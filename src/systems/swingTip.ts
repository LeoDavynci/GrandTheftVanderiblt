import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { keyLabel } from "../core/input";
import { funSettings, writeSave, type SaveData } from "../core/save";
import { el, uiRoot } from "../ui/dom";
import { shouldShowTip, tipDuration, tipOpacity } from "./swingTipMath";

const T = CONFIG.ui.swingTip;

// A small note near the top of the screen the first time web swing is switched on: what the diamond and circle markers mean.
// It never blocks the game (pointer-events none, no pause) and is shown once per save. It only watches swing mode, so it does not hook into the mode switch.
export class SwingTip implements System {
  private node: HTMLElement | null = null;
  private elapsed = 0;

  constructor(private readonly save: SaveData, private readonly swingOn: () => boolean) {}

  update(dt: number): void {
    if (this.node) {
      this.elapsed += dt;
      if (this.elapsed >= tipDuration(T)) { this.remove(); return; }
      this.node.style.opacity = String(tipOpacity(this.elapsed, T));
      return;
    }
    if (!shouldShowTip(this.save.swingTipSeen === true, false, this.swingOn())) return;
    this.save.swingTipSeen = true; // once ever, even if the page closes during the tip
    writeSave(this.save);
    this.build();
  }

  private build(): void {
    const key = keyLabel(funSettings(this.save).keys.swing ?? CONFIG.funMode.keys.swing); // the fallback for players who cannot click
    const box = this.node = el("div", "u-swingtip", "", uiRoot());
    box.style.top = `${T.topPx}px`;
    box.style.opacity = "0";
    box.setAttribute("role", "status");
    el("div", "u-swingtip-lbl", "WEB SWING", box);
    for (const [shape, line] of [["swing", `Diamond: swing. Hold click, then release. (No mouse? Hold ${key}.)`], ["zip", "Circle: zip. You shoot toward it."]] as const) {
      const row = el("div", "u-swingtip-row", "", box);
      el("i", `u-swingtip-mk ${shape}`, "", row);
      el("span", "", line, row);
    }
    this.elapsed = 0;
  }

  private remove(): void {
    this.node?.remove();
    this.node = null;
  }

  dispose(): void { this.remove(); }
}
