import type { Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { Input } from "../core/input";

// Copies the game canvas to the clipboard as a PNG. The HUD, chat and menus are HTML above the canvas, so they are never in the picture.
// It listens for the key itself because some browsers only allow a clipboard write from inside the key press.
export class Screenshot {
  constructor(private scene: Scene, input: Input, private events: EventBus) {
    window.addEventListener("keydown", (e) => {
      // Ctrl or Cmd with the key is a browser shortcut. input.active is false in menus and while typing in chat.
      if (e.code === CONFIG.screenshot.key && !e.repeat && !e.ctrlKey && !e.metaKey && input.active) void this.copy();
    });
  }

  private async copy(): Promise<void> {
    try {
      // WebGL drops the drawn picture after each frame, so read it as soon as the next frame has rendered.
      const picture = new Promise<Blob>((resolve, reject) => { this.scene.onAfterRenderObservable.addOnce(() => this.paint(resolve, reject)); });
      await navigator.clipboard.write([new ClipboardItem({ "image/png": picture })]);
      this.events.emit("toast", { title: "Screenshot copied", body: "Paste it anywhere." });
    } catch (error) {
      console.warn("Could not copy the screenshot", error);
      this.events.emit("toast", { title: "Screenshot failed", body: "The browser would not copy the picture." });
    }
  }

  private paint(resolve: (blob: Blob) => void, reject: (error: Error) => void): void {
    const game = this.scene.getEngine().getRenderingCanvas();
    if (!game) return reject(new Error("no game canvas"));
    // The game draws below screen resolution (the pixel look), so enlarge it the way the screen does.
    const shot = document.createElement("canvas");
    shot.width = Math.round(game.clientWidth * window.devicePixelRatio);
    shot.height = Math.round(game.clientHeight * window.devicePixelRatio);
    const paint = shot.getContext("2d");
    if (paint) {
      paint.imageSmoothingEnabled = game.style.imageRendering !== "pixelated";
      paint.drawImage(game, 0, 0, shot.width, shot.height);
    }
    shot.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("the canvas gave no picture"))), "image/png");
  }
}
