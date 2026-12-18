import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import { sharedHour } from "../net/clock";

/** Advance an hour-of-day (0..24) by dt real seconds, wrapping at 24. */
export const advanceHour = (hour: number, dt: number, dayMinutes: number): number =>
  (hour + (dt * 24) / (dayMinutes * 60)) % 24;

// Owns the game clock and tells the UI about it. Lighting (P2-1) will read the same hour later.
export class TimeOfDay implements System {
  private lastMinute = -1;
  /** In a multiplayer room the clock follows the wall clock, the same for everyone; the settings slider and freeze do nothing. */
  synced = false;
  /** Hours an admin added to the shared clock. */
  offset = 0;
  frozen = false; // set from the settings panel to hold the sun where it is

  constructor(private events: EventBus, public hour: number = CONFIG.time.startHour) {}

  /** Jump the clock to an hour (0..24). Works while frozen. */
  set(hour: number): void {
    if (this.synced) return;
    this.hour = ((hour % 24) + 24) % 24;
    this.lastMinute = Math.floor(this.hour * 60);
    this.events.emit("timeChanged", { hour: this.hour });
  }

  update(dt: number): void {
    if (this.synced) this.hour = (sharedHour(Date.now(), CONFIG.net.dayMinutes, CONFIG.time.startHour) + this.offset) % 24;
    else if (!this.frozen) this.hour = advanceHour(this.hour, dt, CONFIG.time.dayLengthMinutes);
    const minute = Math.floor(this.hour * 60);
    if (minute !== this.lastMinute) { this.lastMinute = minute; this.events.emit("timeChanged", { hour: this.hour }); }
  }
}
