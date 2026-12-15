import type { Input } from "../core/input";
import type { System } from "../core/game";

/** = (also + with Shift) zooms the HUD minimap in and - zooms it out. Game input is off behind menus and the chat box, so the keys only work in the world. */
export class MinimapZoom implements System {
  constructor(private readonly input: Input, private readonly minimap: { zoomBy(dir: 1 | -1): void }) {}

  update(): void {
    if (this.input.pressed("Equal") || this.input.pressed("NumpadAdd")) this.minimap.zoomBy(1);
    if (this.input.pressed("Minus") || this.input.pressed("NumpadSubtract")) this.minimap.zoomBy(-1);
  }
}
