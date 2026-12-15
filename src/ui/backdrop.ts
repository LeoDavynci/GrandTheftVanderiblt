import { Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import type { Walker } from "../player/walker";
import { el, uiRoot } from "./dom";
import { tourPose } from "./mapMath";
import { clearOfGround, widenStops } from "./tourCamera";
import { TOUR_STOPS } from "./tourStops";

const T = CONFIG.ui.menuTour;
const DEG = Math.PI / 180;
const STOPS = widenStops(TOUR_STOPS, T.radiusMul, T.heightMul); // a higher, wider view than the buildings' own orbit radius and height

// Title screen camera: the walker's own camera (so bloom and night grading still apply) tours the fitted buildings.
// The walker body is parked at each stop (so chunk streaming, lights and crowd follow the camera) and goes back to where it was on stop().
export class Backdrop implements System {
  readonly runWhenPaused = true;
  private on = false;
  private t = 0;
  private stop_: number | null = null; // stop the body is currently parked at
  private home: { x: number; y: number; z: number; yaw: number } | null = null;
  private readonly fade = el("canvas", "u-tour-fade", "", uiRoot()); // holds the last frame of the previous stop, so the jump dissolves instead of cutting through black
  private snapUntil = 0; // tour time until which every rendered frame is copied into fade
  private readonly caption = el("div", "u-tour-cap", "", uiRoot());

  constructor(private walker: Walker, _center: { x: number; z: number }, private groundAt: (x: number, z: number) => number) {
    this.fade.hidden = this.caption.hidden = true;
    const scene = walker.camera.getScene(), engine = scene.getEngine();
    scene.onAfterRenderObservable.add(() => { // the drawing buffer is only readable inside the frame that rendered it
      const src = engine.getRenderingCanvas();
      if (!this.on || this.t > this.snapUntil || !src || !src.width) return;
      if (this.fade.width !== src.width || this.fade.height !== src.height) { this.fade.width = src.width; this.fade.height = src.height; } // full resolution, so the held frame matches the live view and does not look soft
      this.fade.getContext("2d")?.drawImage(src, 0, 0);
    });
  }

  start(): void {
    this.on = true;
    this.t = 0;
    this.stop_ = null;
    this.snapUntil = 0;
    this.fade.width = this.fade.height = 1; // clears the old frame: the first stop fades in from the CSS gradient
    this.home ??= { ...this.walker.pose };
    this.walker.enabled = false;
    this.walker.hideAvatar();
    this.fade.hidden = this.caption.hidden = false;
  }

  get active(): boolean { return this.on; }

  /** Stop flying the camera but keep the walker idle, for the character screen. */
  hold(): void { this.on = false; this.fade.hidden = this.caption.hidden = true; }

  stop(): void {
    this.on = false;
    this.fade.hidden = this.caption.hidden = true;
    if (this.home) this.walker.placeAt(this.home.x, this.home.y, this.home.z, this.home.yaw);
    this.home = null;
    this.walker.enabled = true; // first live frame puts the camera and avatar back
  }

  update(dt: number): void {
    if (!this.on) return;
    this.t += dt;
    const w = tourPose(this.t, STOPS, T.dwellSec, T.sweepDeg, T.holdSec, T.fadeSec), s = w.stop, g = this.groundAt(s.x, s.z), cam = this.walker.camera;
    const left = T.dwellSec - (this.t % T.dwellSec);
    this.snapUntil = left < 0.3 ? this.t + 0.3 : 0; // copy frames only in the last moments of a stop
    if (this.stop_ !== w.index) {
      this.stop_ = w.index;
      this.walker.placeAt(s.x, g + 0.3, s.z, 0);
      this.walker.hideAvatar();
      this.caption.textContent = s.name.toUpperCase();
    }
    this.fade.style.opacity = String(w.fade);
    this.caption.style.opacity = String(1 - w.fade);
    cam.fov = T.fovDeg * DEG;
    cam.position.set(w.pose.pos[0], clearOfGround(g + w.pose.pos[1], this.groundAt(w.pose.pos[0], w.pose.pos[2]), T.minClearanceM), w.pose.pos[2]);
    cam.setTarget(new Vector3(w.pose.target[0], g + w.pose.target[1] * T.lookHeightMul, w.pose.target[2]));
  }
}
