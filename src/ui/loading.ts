import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import { loadPercent } from "./format";

// The static splash is visible while the game's JavaScript downloads.
export class LoadingScreen {
  constructor(events: EventBus) {
    const root = document.getElementById("loading-screen");
    const progress = document.getElementById("loading-progress");
    const fill = document.getElementById("loading-fill");
    const percent = document.getElementById("loading-percent");
    if (!root || !progress || !fill || !percent) return;

    const fadeMs = CONFIG.ui.fadeSec * 1000;
    root.style.setProperty("--loading-theme-duration", `${fadeMs}ms`);
    const stop = events.on("loadProgress", ({ done, total }) => {
      const value = loadPercent(done, total);
      progress.setAttribute("aria-valuenow", String(value));
      fill.style.inlineSize = `${value}%`;
      percent.textContent = `${value}%`;

      if (total > 0 && done >= total) {
        stop();
        root.setAttribute("aria-hidden", "true");
        root.classList.add("is-leaving");
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.setTimeout(() => root.remove(), reducedMotion ? 0 : fadeMs);
      }
    });
  }
}
