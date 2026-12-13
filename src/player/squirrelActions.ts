import { CONFIG } from "../core/config";

const Q = CONFIG.squirrelActions;
type Point = { x: number; y: number; z: number };
const snacks = ["Half a bagel", "A waffle fry", "One heroic peanut", "A suspiciously fresh croissant"];

// Session inventory. Bin objects are stable for the lifetime of the street props.
export class SquirrelActions {
  private refill = new Map<Point, number>();
  private nextBite = 0;
  private time = 0;
  private snacks = 0;
  private boostedUntil = 0;

  tick(dt: number): void { this.time += dt; }
  get boosted(): boolean { return this.time < this.boostedUntil; }

  bite(tryBite: () => boolean): string | null {
    if (this.time < this.nextBite) return null;
    this.nextBite = this.time + Q.biteDelay;
    return tryBite() ? "Ankle ambush! One startled student." : "Get closer to a student's shoes.";
  }

  search(p: Point, bins: readonly Point[]): string {
    let best: Point | undefined, distance: number = Q.binReach;
    for (const bin of bins) {
      const d = Math.hypot(bin.x - p.x, bin.z - p.z);
      if (d <= distance && Math.abs(bin.y - p.y) <= Q.heightTolerance) { best = bin; distance = d; }
    }
    if (!best) return "Look for a dark green sidewalk bin.";
    const wait = (this.refill.get(best) ?? 0) - this.time;
    if (wait > 0) return `Picked clean. Try again in ${Math.ceil(wait)}s.`;
    if (this.snacks >= Q.capacity) return "Cheeks full! Press B to eat.";
    this.refill.set(best, this.time + Q.refillSec);
    this.snacks++;
    const food = snacks[Math.floor(Math.abs(best.x + best.z)) % snacks.length];
    return `${food}! ${this.snacks}/${Q.capacity} snacks. B for a speed boost.`;
  }

  eat(): string {
    if (this.boosted) return "Still riding the sugar rush!";
    if (!this.snacks) return "Press X beside a bin to find snacks.";
    this.snacks--;
    this.boostedUntil = this.time + Q.boostSec;
    return `Sugar rush! Faster for ${Q.boostSec}s. Snacks left: ${this.snacks}.`;
  }
}
