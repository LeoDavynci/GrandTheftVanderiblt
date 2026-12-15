import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import { footprintDistance } from "../ui/mapMath";
import { waypointReached } from "../ui/waypointMath";

type Pt = readonly [number, number];

export interface Waypoint {
  x: number; z: number;
  /** Name of the place it points at, for the HUD and the map. */
  name: string | null;
  /** Id of the building it points at, so the map can tell that a reticle locked on that building is on the waypoint. */
  placeId?: string;
  /** Footprint of the building it points at, so arriving at any wall counts, not just the door. */
  footprint?: readonly Pt[];
}

/** The one active waypoint (this player only, not networked). The map, minimap, beacon and edge arrow read `current`; changes also go out as "waypointChanged". It clears itself on arrival. */
export class Waypoints implements System {
  readonly runWhenPaused = true;
  private wp: Waypoint | null = null;

  constructor(private readonly events: EventBus, private readonly pos: () => { x: number; z: number }, private readonly active: () => boolean = () => true) {}

  get current(): Waypoint | null { return this.wp; }

  set(w: Waypoint): void { this.wp = w; this.events.emit("waypointChanged", { waypoint: { x: w.x, z: w.z, name: w.name } }); }

  clear(): void {
    if (!this.wp) return;
    this.wp = null;
    this.events.emit("waypointChanged", { waypoint: null });
  }

  update(): void {
    const w = this.wp;
    if (!w || !this.active()) return;
    const p = this.pos();
    if (!waypointReached(Math.hypot(w.x - p.x, w.z - p.z), w.footprint ? footprintDistance(p.x, p.z, w.footprint) : Infinity, CONFIG.ui.waypoint.reachM)) return;
    this.clear();
    this.events.emit("toast", { title: "Waypoint reached", body: w.name ?? "You made it" });
  }
}
