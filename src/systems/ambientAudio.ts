import { mixLevel } from "../core/mixer";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";

const LAYERS = [
  { src: "/assets/audio/wind-birds.ogg", gain: CONFIG.audio.wind },
  { src: "/assets/audio/birds.ogg", gain: CONFIG.audio.birds },
] as const;

/** Looping nature bed (birds and wind). Browsers block audio until a gesture, so it starts on the first click or key press. */
export class AmbientAudio implements System {
  private readonly els = LAYERS.map((l) => Object.assign(new Audio(l.src), { loop: true, preload: "auto" }));
  private volume: number;
  private started = false;

  constructor(events: EventBus, volume: number) { // volume arrives already scaled by the ambience slider
    this.volume = volume;
    this.apply();
    events.on("settingsChanged", (s) => { this.volume = s.volume * mixLevel(s.mix, "ambience"); this.apply(); });
    const start = () => {
      if (this.started) return;
      this.started = true;
      window.removeEventListener("pointerdown", start); window.removeEventListener("keydown", start);
      for (const a of this.els) void a.play().catch(() => { this.started = false; });
    };
    window.addEventListener("pointerdown", start); window.addEventListener("keydown", start);
  }

  private apply(): void { this.els.forEach((a, i) => { a.volume = Math.min(1, Math.max(0, this.volume * LAYERS[i]!.gain)); }); }

  update(): void {}
}
