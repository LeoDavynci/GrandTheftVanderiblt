import { CHAT_MAX } from "../net/protocol";
import { el, uiRoot } from "./dom";
import { playerColor } from "./mapMath";

const KEEP = 40, SHOWN_MS = 12000;

export interface ChatOptions {
  /** Send a line to the room. False when we are not in one. */
  send: (text: string) => boolean;
  /** Game keys are ignored while the box is open. */
  setGameInput: (on: boolean) => void;
  name: () => string;
  /** True while a full screen menu covers the world. */
  menuOpen: () => boolean;
}

// Chat, bottom left. Enter opens the box, Enter sends (empty Enter closes), Esc cancels. Lines fade after a few seconds unless the box is open.
export class Chat {
  private readonly root = el("div", "u-chat", "", uiRoot());
  private readonly log = el("div", "u-chat-log", "", this.root);
  private readonly box = el("input", "u-chat-box", "", this.root);
  private open = false;

  constructor(private o: ChatOptions) {
    this.box.maxLength = CHAT_MAX;
    this.box.placeholder = "Say something. Enter sends, Esc cancels";
    this.box.setAttribute("aria-label", "Chat message");
    el("div", "u-chat-hint", "ENTER  Chat", this.root);
    window.addEventListener("keydown", (e) => {
      if (e.code !== "Enter" || this.open || e.repeat || o.menuOpen() || e.target instanceof HTMLInputElement) return;
      e.preventDefault();
      this.show(true);
    });
    this.box.addEventListener("keydown", (e) => {
      e.stopPropagation(); // typing must not reach the game's key handlers (M, L, WASD...)
      if (e.code === "Escape") { this.show(false); return; }
      if (e.code !== "Enter") return;
      e.preventDefault();
      const text = this.box.value.trim();
      if (text) this.say(text);
      this.show(false);
    });
    this.box.addEventListener("keyup", (e) => e.stopPropagation());
  }

  /** Close the box, and give game keys back. Safe to call when it is already closed. */
  close(): void { if (this.open) this.show(false); }

  /** A line from someone else. */
  push(name: string, text: string, color?: string): void { this.line(name, text, color); }

  private say(text: string): void {
    if (this.o.send(text)) this.line(this.o.name(), text, "#fff");
    else this.line("", "Chat works in multiplayer. Join a room from the title screen.", undefined, true);
  }

  private show(on: boolean): void {
    this.open = on;
    this.root.classList.toggle("open", on);
    this.o.setGameInput(!on);
    if (on) this.box.focus(); else { this.box.value = ""; this.box.blur(); }
  }

  private line(name: string, text: string, color?: string, sys = false): void {
    const row = el("div", sys ? "u-chat-line sys" : "u-chat-line", "", this.log);
    if (name) { const b = el("b", "", name, row); b.style.color = color ?? playerColor(hash(name)); }
    row.append(document.createTextNode(text)); // text node, never innerHTML: other players write this
    while (this.log.childElementCount > KEEP) this.log.firstElementChild!.remove();
    setTimeout(() => row.classList.add("old"), SHOWN_MS);
  }
}

const hash = (s: string): number => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) % 256; };
