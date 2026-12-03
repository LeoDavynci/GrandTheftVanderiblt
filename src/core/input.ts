// Keyboard state (by physical key code) and accumulated mouse look. Mouse only counts while pointer-locked.
export class Input {
  private down = new Set<string>();
  private taps = new Set<string>();
  private dx = 0;
  private dy = 0;

  constructor(canvas: HTMLCanvasElement) {
    window.addEventListener("keydown", (e) => { if (!e.repeat) { this.down.add(e.code); this.taps.add(e.code); } });
    window.addEventListener("mousedown", (e) => { if (e.button === 0 && document.pointerLockElement === canvas) this.taps.add("Mouse0"); });
    window.addEventListener("keyup", (e) => this.down.delete(e.code));
    window.addEventListener("blur", () => this.down.clear());
    canvas.addEventListener("click", () => { if (document.pointerLockElement !== canvas) void canvas.requestPointerLock(); });
    window.addEventListener("mousemove", (e) => {
      if (document.pointerLockElement === canvas) { this.dx += e.movementX; this.dy += e.movementY; }
    });
  }

  held(code: string): boolean { return this.down.has(code); }

  /** True once per key press (not while held). Call at most once per code per frame. */
  pressed(code: string): boolean { return this.taps.delete(code); }

  /** Mouse movement since the last call. */
  look(): { dx: number; dy: number } {
    const r = { dx: this.dx, dy: this.dy };
    this.dx = this.dy = 0;
    return r;
  }
}
