import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import type { Walker } from "../player/walker";
import { Hotbar } from "../ui/hotbar";
import { activeMode, SLOTS, targetMode, type ModeId } from "../ui/hotbarMath";
import { SQUIRREL_BUILDS } from "../world/squirrelMesh";
import type { Drone } from "./drone";
import type { Rides } from "./rides";

const H = CONFIG.hotbar;

// Keys 1 to 7 switch how you get around: on foot, bike, squirrel, car (only beside a road), scooter, drone, web swing. Pressing the slot
// you are in goes back on foot. Swing is what turns fun mode on: web swing, double jump and the glider (Walker.swingMode).
export class ModeSwitch implements System {
  private readonly view = new Hotbar();
  private poll = 0;
  private off: Array<() => void> = [];

  constructor(private events: EventBus, private input: Input, private walker: Walker, private rides: Rides, private drone: () => Drone | null) {
    this.off.push(events.on("screenChanged", ({ screen }) => this.view.setVisible(screen === "none")));
  }

  private get droneUp(): boolean { return this.drone()?.active ?? false; }

  private current(): ModeId {
    return activeMode({ squirrel: !!this.walker.squirrel, ride: this.rides.rideKind, drone: this.droneUp, swing: this.walker.swingMode });
  }

  /** Cannot switch right now: indoors, riding along on someone else's ride, or in dev flight. */
  private get blocked(): boolean { return this.walker.indoors || this.walker.seated || this.walker.flying; }

  update(dt: number): void {
    const now = this.current();
    if (this.walker.swingMode && now !== "swing" && now !== "walk") this.walker.swingMode = false; // got on a ride by hand: swing is off
    this.view.set(this.current());
    if ((this.poll -= dt) <= 0) {
      this.poll = H.pollSec;
      for (const slot of SLOTS) {
        const dim = slot.id !== now && slot.id !== "walk" && (this.blocked || (slot.id === "car" && !this.rides.roadNear(H.carRoadM)));
        this.view.setDim(slot.id, dim);
      }
    }
    if (!this.walker.enabled && !this.droneUp) return; // a menu, the helicopter or a door scene has the keys
    for (const slot of SLOTS) if (this.input.pressed(slot.code)) { this.select(slot.id); break; }
  }

  select(pressed: ModeId): void {
    const cur = this.current(), target = targetMode(cur, pressed);
    if (target === cur) return;
    if (target !== "walk" && this.blocked) return this.refuse(pressed, this.walker.indoors ? "Step outside first" : "Not right now");
    if (target === "car" && !this.rides.roadNear(H.carRoadM)) return this.refuse(pressed, "Stand near a road to get a car");
    if (!this.leave(cur)) return this.refuse(pressed, "Land first");
    this.enter(target);
  }

  private refuse(slot: ModeId, body: string): void {
    this.view.nope(slot);
    this.events.emit("toast", { title: "Can't switch", body });
  }

  /** Get out of whatever the player is in. False when that is not allowed yet (airborne on a ride). */
  private leave(cur: ModeId): boolean {
    const w = this.walker;
    switch (cur) {
      case "drone": this.drone()?.stop(); return true;
      case "squirrel": w.setSquirrel(null); this.events.emit("modeChanged", { mode: "student" }); return true;
      case "bike": case "scooter": case "car": return this.rides.release();
      case "swing": w.swingMode = false; return true;
      case "walk": return true;
    }
  }

  private enter(target: ModeId): void {
    const w = this.walker;
    switch (target) {
      case "bike": case "scooter": this.rides.summon(target); break;
      case "car": if (!this.rides.summonCar(H.carRoadM)) this.refuse("car", "Stand near a road to get a car"); break;
      case "squirrel": w.setSquirrel(Math.floor(Math.random() * SQUIRREL_BUILDS.length)); this.events.emit("modeChanged", { mode: "squirrel" }); break;
      case "drone": this.drone()?.start(); break;
      case "swing": w.swingMode = true; break;
      case "walk": break;
    }
  }

  dispose(): void { this.off.forEach((f) => f()); this.view.dispose(); }
}

