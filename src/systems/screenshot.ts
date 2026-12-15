import type { Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import type { Input } from "../core/input";

/** File name for a shot taken at `at`, in local time, such as vanderbilt-2026-12-15-14-03-09.png. */
export function screenshotName(at: Date, prefix: string = CONFIG.screenshot.filePrefix): string {
  const two = (n: number): string => String(n).padStart(2, "0");
  const day = [at.getFullYear(), two(at.getMonth() + 1), two(at.getDate())];
  return `${prefix}-${[...day, two(at.getHours()), two(at.getMinutes()), two(at.getSeconds())].join("-")}.png`;
}

// Downloads the game canvas as a PNG. The HUD, chat and menus are HTML above the canvas, so they are never in the picture.
export class Screenshot implements System {
  constructor(private scene: Scene, private input: Input, private events: EventBus) {}

  update(): void {
    // WebGL drops the drawn picture after each frame, so read it as soon as this frame has rendered.
    if (this.input.pressed(CONFIG.screenshot.key)) this.scene.onAfterRenderObservable.addOnce(() => this.save());
  }

  private save(): void {
    const game = this.scene.getEngine().getRenderingCanvas();
    if (!game) return;
    // The game draws below screen resolution (the pixel look), so enlarge it the way the screen does.
    const shot = document.createElement("canvas");
    shot.width = Math.round(game.clientWidth * window.devicePixelRatio);
    shot.height = Math.round(game.clientHeight * window.devicePixelRatio);
    const paint = shot.getContext("2d");
    if (paint) {
      paint.imageSmoothingEnabled = game.style.imageRendering !== "pixelated";
      paint.drawImage(game, 0, 0, shot.width, shot.height);
    }
    shot.toBlob((blob) => {
      if (!blob) {
        this.events.emit("toast", { title: "Screenshot failed", body: "The browser could not save the picture." });
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = screenshotName(new Date());
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), CONFIG.screenshot.revokeMs);
      this.events.emit("toast", { title: "Screenshot saved", body: link.download });
    }, "image/png");
  }
}
