import "./ui.css";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import { el, uiRoot } from "./dom";
import { loadPercent } from "./format";

// Shown from construction until loadProgress reaches done >= total, then fades out and removes itself.
export class LoadingScreen {
  private readonly root = el("div", "u-screen solid u-fade", "", uiRoot());
  private readonly fill = el("b");
  private readonly label = el("span", "u-lbl", "Loading");
  private readonly pct = el("span", "u-lbl", "0%");

  constructor(events: EventBus) {
    this.root.style.setProperty("--fade", `${CONFIG.ui.fadeSec}s`);
    const box = el("div", "", "", this.root);
    box.style.width = "min(420px, 80vw)";
    const title = el("div", "", "VANDY GAME", box);
    title.style.cssText = "font-size:32px;font-weight:300;letter-spacing:.4em";
    el("div", "u-lbl", "Unofficial fan project", box).style.margin = "10px 0 28px";
    el("div", "u-bar", "", box).appendChild(this.fill);
    const row = el("div", "u-row", "", box);
    row.style.borderBottom = "0";
    row.append(this.label, this.pct);
    el("div", "", "Tip: squirrels have the right of way.", box).style.color = "var(--fg-2)";
    events.on("loadProgress", ({ done, total }) => {
      const p = loadPercent(done, total);
      this.fill.style.width = `${p}%`;
      this.pct.textContent = `${p}%`;
      this.label.textContent = `Loading ${done} / ${total}`;
      if (total > 0 && done >= total) this.hide();
    });
  }

  private hide(): void {
    this.root.classList.add("out");
    window.setTimeout(() => this.root.remove(), CONFIG.ui.fadeSec * 1000);
  }
}
