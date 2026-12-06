import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import { LOAD_TASKS } from "../core/loadTasks";
import { loadPercent } from "./format";

// The static splash is visible while the game's JavaScript downloads.
export class LoadingScreen {
  constructor(events: EventBus) {
    const root = document.getElementById("loading-screen");
    const progress = document.getElementById("loading-progress");
    const fill = document.getElementById("loading-fill");
    const percent = document.getElementById("loading-percent");
    if (!root || !progress || !fill || !percent) return;

    const detail = document.getElementById("loading-detail");
    if (!detail) return;
    const total = Object.keys(LOAD_TASKS).length;
    let finished = 0;
    const setPercent = (value: number): void => {
      progress.setAttribute("aria-valuenow", String(value));
      fill.style.inlineSize = `${value}%`;
      percent.textContent = `${value}%`;
    };
    events.on("loadTask", ({ id, state }) => {
      if (state === "start") detail.textContent = `${LOAD_TASKS[id]}...`;
      else setPercent(Math.min(99, loadPercent(++finished, total))); // 100 is left to the final loadProgress
    });

    const fadeMs = CONFIG.ui.fadeSec * 1000;
    root.style.setProperty("--loading-theme-duration", `${fadeMs}ms`);
    const stop = events.on("loadProgress", ({ done, total }) => {
      if (total > 0 && done >= total) {
        setPercent(100);
        stop();
        root.setAttribute("aria-hidden", "true");
        root.classList.add("is-leaving");
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.setTimeout(() => root.remove(), reducedMotion ? 0 : fadeMs);
      }
    });
  }
}
