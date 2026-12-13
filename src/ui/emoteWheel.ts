import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { EMOTES, type Emote } from "../player/emotes";
import { el, uiRoot } from "./dom";

const E = CONFIG.emotes;
const DIRECTIONS = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"];

export class EmoteWheel implements System {
  readonly runWhenPaused = true;
  private readonly listeners = new AbortController();
  private readonly root = el("div", "u-emote-wheel", "", uiRoot());
  private readonly choices: HTMLElement[];
  private selected = -1;
  private x = 0;
  private y = 0;

  constructor(private readonly available: () => boolean, private readonly play: (emote: Emote) => void) {
    this.root.hidden = true;
    this.root.setAttribute("aria-label", "Emote wheel");
    this.choices = EMOTES.map((emote, i) => el("div", "u-emote-choice", `${i + 1} ${emote}`, this.root));
    el("div", "u-emote-help", "Release G to emote", this.root);
    const options = { capture: true, signal: this.listeners.signal };
    window.addEventListener("keydown", (event) => {
      if (event.code === E.key && this.available()) {
        event.stopImmediatePropagation();
        if (!event.repeat) this.root.hidden = false;
        return;
      }
      if (this.root.hidden) return;
      if (event.code === "Escape") {
        event.stopImmediatePropagation();
        this.close();
        return;
      }
      const arrow = DIRECTIONS.indexOf(event.code);
      const digit = EMOTES.findIndex((_, i) => event.code === `Digit${i + 1}`);
      const choice = arrow >= 0 ? arrow : digit;
      if (choice < 0) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      this.select(choice);
    }, options);
    window.addEventListener("keyup", (event) => {
      if (event.code !== E.key || this.root.hidden) return;
      event.stopImmediatePropagation();
      const emote = EMOTES[this.selected];
      this.close();
      if (emote && this.available()) this.play(emote);
    }, options);
    window.addEventListener("mousemove", (event) => {
      if (this.root.hidden) return;
      event.stopImmediatePropagation();
      if (document.pointerLockElement) {
        this.x += event.movementX;
        this.y += event.movementY;
        const dist = Math.hypot(this.x, this.y);
        if (dist > E.cursorLimitPx) {
          this.x *= E.cursorLimitPx / dist;
          this.y *= E.cursorLimitPx / dist;
        }
      } else {
        const bounds = this.root.getBoundingClientRect();
        this.x = event.clientX - (bounds.left + bounds.width / 2);
        this.y = event.clientY - (bounds.top + bounds.height / 2);
      }
      const vertical = Math.abs(this.y) >= Math.abs(this.x);
      this.select(Math.hypot(this.x, this.y) < E.deadZonePx ? -1 : vertical ? (this.y < 0 ? 0 : 2) : (this.x > 0 ? 1 : 3));
    }, options);
    window.addEventListener("mousedown", (event) => {
      if (!this.root.hidden) event.stopImmediatePropagation();
    }, options);
    window.addEventListener("blur", () => this.close(), options);
  }

  update(): void {
    if (!this.root.hidden && !this.available()) this.close();
  }

  dispose(): void {
    this.listeners.abort();
    this.root.remove();
  }

  private select(index: number): void {
    if (index === this.selected) return;
    this.choices[this.selected]?.classList.remove("selected");
    this.selected = index;
    this.choices[index]?.classList.add("selected");
  }

  private close(): void {
    this.root.hidden = true;
    this.x = this.y = 0;
    this.select(-1);
  }
}
