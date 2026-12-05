import { Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import type { Walker } from "../player/walker";
import { orbitPose } from "./mapMath";

const O = CONFIG.ui.menuOrbit;
const DEG = Math.PI / 180;

// Title screen camera: the walker's own camera (so bloom and night grading still apply) circles the spawn while the walker sits idle.
// The walker body never moves, so chunk streaming, lights and crowd all keep following the spawn area.
export class Backdrop implements System {
  readonly runWhenPaused = true;
  private on = false;
  private t = 0;

  constructor(private walker: Walker, private center: { x: number; z: number }, private groundAt: (x: number, z: number) => number) {}

  start(): void {
    this.on = true;
    this.walker.enabled = false;
    this.walker.hideAvatar();
  }

  get active(): boolean { return this.on; }

  /** Stop flying the camera but keep the walker idle, for the character screen. */
  hold(): void { this.on = false; }

  stop(): void {
    this.on = false;
    this.walker.enabled = true; // first live frame puts the camera and avatar back
  }

  update(dt: number): void {
    if (!this.on) return;
    this.t += dt;
    const g = this.groundAt(this.center.x, this.center.z), p = orbitPose(this.t, this.center, O.radiusM, O.heightM, O.periodSec), cam = this.walker.camera;
    cam.fov = 62 * DEG;
    cam.position.set(p.pos[0], g + p.pos[1], p.pos[2]);
    cam.setTarget(new Vector3(p.target[0], g + p.target[1], p.target[2]));
  }
}
