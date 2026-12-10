import { CONFIG } from "../core/config";
import type { Input } from "../core/input";
import { el, uiRoot } from "./dom";

const T = CONFIG.ui.touch;

/** Phone and tablet controls: left stick walks, dragging anywhere else looks, buttons on the right.
 *  Everything is sent to the game as ordinary key events, so walker, drone, rides and menus need no changes. */
export function isTouchDevice(): boolean {
  return matchMedia("(pointer: coarse)").matches || new URLSearchParams(location.search).has("touch"); // ?touch for testing on a desktop
}

// [label, key, hold]. Hold buttons stay down while touched (jump, slide); the rest are a tap.
const BUTTONS: readonly (readonly [string, string, string])[] = [
  ["JUMP", "Space", "big"], ["USE", "KeyE", ""], ["BIKE", "KeyB", ""], ["SLIDE", "KeyX", ""], ["DRONE", "KeyP", ""], ["MAP", "KeyM", "top"],
];

export class TouchControls {
  private held = new Set<string>();

  constructor(input: Input) {
    if (!isTouchDevice()) return;
    document.body.classList.add("is-touch");
    HTMLCanvasElement.prototype.requestPointerLock = () => Promise.resolve(); // no pointer lock on phones, and the menus ask for it after every close
    const root = el("div", "u-touch", "", uiRoot());
    this.bindLook(root, input);
    this.bindStick(root);
    const pad = el("div", "u-tpad", "", root);
    for (const [label, code, cls] of BUTTONS) {
      const b = el("button", `u-tbtn ${cls}`.trim(), label, cls === "top" ? root : pad);
      b.onpointerdown = (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); this.key(code, true); b.classList.add("on"); };
      const up = (): void => { this.key(code, false); b.classList.remove("on"); };
      b.onpointerup = up; b.onpointercancel = up;
    }
    // Fullscreen needs a user gesture, so ask on the first touch (and again if the player leaves it). iPhone Safari has no fullscreen API: use Add to Home Screen.
    const goFull = (): void => { if (!document.fullscreenElement) void document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => undefined); };
    window.addEventListener("pointerdown", goFull, { capture: true });
    for (const t of ["gesturestart", "dblclick"]) document.addEventListener(t, (e) => e.preventDefault(), { passive: false }); // iOS pinch zoom and double-tap zoom
    window.addEventListener("blur", () => { for (const c of [...this.held]) this.key(c, false); });
  }

  private key(code: string, down: boolean): void {
    if (down === this.held.has(code)) return;
    if (down) this.held.add(code); else this.held.delete(code);
    window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { code }));
  }

  private bindLook(root: HTMLElement, input: Input): void {
    const zone = el("div", "u-tlook", "", root);
    let id = -1, x = 0, y = 0;
    zone.onpointerdown = (e) => { if (id >= 0) return; id = e.pointerId; x = e.clientX; y = e.clientY; zone.setPointerCapture(id); };
    zone.onpointermove = (e) => {
      if (e.pointerId !== id) return;
      input.addLook((e.clientX - x) * T.lookScale, (e.clientY - y) * T.lookScale);
      x = e.clientX; y = e.clientY;
    };
    const end = (e: PointerEvent): void => { if (e.pointerId === id) id = -1; };
    zone.onpointerup = end; zone.onpointercancel = end;
  }

  private bindStick(root: HTMLElement): void {
    const zone = el("div", "u-tstick", "", root), base = el("div", "u-tbase", "", zone), knob = el("div", "u-tknob", "", base);
    let id = -1;
    const set = (nx: number, ny: number): void => { // nx right, ny down, each -1..1
      const m = Math.hypot(nx, ny), on = m > T.deadZone;
      this.key("KeyD", on && nx > 0.38); this.key("KeyA", on && nx < -0.38);
      this.key("KeyS", on && ny > 0.38); this.key("KeyW", on && ny < -0.38);
      this.key("ShiftLeft", on && m > T.sprintAt);
      knob.style.transform = `translate(${nx * 50}%, ${ny * 50}%)`;
    };
    const move = (e: PointerEvent): void => {
      const r = base.getBoundingClientRect(), R = r.width / 2;
      const dx = (e.clientX - (r.left + R)) / R, dy = (e.clientY - (r.top + R)) / R, m = Math.hypot(dx, dy) || 1;
      set(dx / Math.max(1, m), dy / Math.max(1, m));
    };
    zone.onpointerdown = (e) => { if (id >= 0) return; id = e.pointerId; zone.setPointerCapture(id); move(e); };
    zone.onpointermove = (e) => { if (e.pointerId === id) move(e); };
    const end = (e: PointerEvent): void => { if (e.pointerId === id) { id = -1; set(0, 0); } };
    zone.onpointerup = end; zone.onpointercancel = end;
  }
}
