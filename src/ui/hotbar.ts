import "./ui.css";
import { keyLabel } from "../core/input";
import { el, uiRoot } from "./dom";
import { icon } from "./hotbarIcons";
import { SLOTS, slotNumber, type ModeId } from "./hotbarMath";

// The mode bar at the bottom center: seven numbered slots and a map chip. It only draws; ModeSwitch decides what a press does.
export class Hotbar {
  private readonly root = el("div", "u-hud u-hotbar-root", "", uiRoot());
  private readonly slots = new Map<ModeId, HTMLElement>();
  private readonly caption: HTMLElement;
  private active: ModeId | null = null;

  constructor() {
    const dock = el("div", "u-hotbar", "", this.root);
    const bar = el("div", "u-hotbar-bar", "", dock);
    for (const slot of SLOTS) {
      const b = el("div", "u-slot", "", bar);
      b.dataset.mode = slot.id;
      b.title = `${slot.name} (${slotNumber(slot)})`;
      el("span", "u-slot-n", slotNumber(slot), b);
      b.appendChild(icon(slot.id));
      this.slots.set(slot.id, b);
    }
    const map = el("div", "u-slot u-map", "", bar); // not a mode: a reminder that M opens the map
    map.title = "Map (M)";
    el("span", "u-slot-n", keyLabel("KeyM"), map);
    map.appendChild(icon("map"));
    this.caption = el("div", "u-hotbar-cap", "", dock);
    this.set("walk");
  }

  /** Light up one slot and name it under the bar. */
  set(mode: ModeId): void {
    if (mode === this.active) return;
    this.active = mode;
    for (const [id, node] of this.slots) node.classList.toggle("on", id === mode);
    this.caption.textContent = (SLOTS.find((s) => s.id === mode)?.name ?? "").toUpperCase();
  }

  /** Dim a slot that cannot be used right now (no road for the car, indoors). */
  setDim(mode: ModeId, dim: boolean): void { this.slots.get(mode)?.classList.toggle("dim", dim); }

  /** A press that was refused: shake the slot. */
  nope(mode: ModeId): void {
    const node = this.slots.get(mode);
    if (!node) return;
    node.classList.remove("nope");
    void node.offsetWidth; // restart the animation
    node.classList.add("nope");
  }

  setVisible(on: boolean): void { this.root.hidden = !on; }

  dispose(): void { this.root.remove(); }
}
