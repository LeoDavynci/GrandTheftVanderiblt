import "./ui.css";
import { el, uiRoot } from "./dom";

// Who is in the room, top right under the settings button. Hidden when playing alone.
export class OnlineList {
  private readonly root = el("div", "u-hud u-online-wrap", "", uiRoot());
  private readonly box = el("div", "u-online", "", this.root);
  private key = "";

  constructor() { this.box.hidden = true; }

  /** names: the other players. null hides the list (singleplayer or not connected). */
  set(you: string, names: readonly string[] | null): void {
    const key = names ? `${you}|${names.join("|")}` : "";
    if (key === this.key) return;
    this.key = key;
    this.box.hidden = !names;
    this.box.replaceChildren();
    if (!names) return;
    el("div", "u-online-head", `ONLINE · ${names.length + 1}`, this.box);
    el("div", "u-online-row you", `${you} (you)`, this.box);
    for (const n of names) el("div", "u-online-row", n, this.box);
  }
}
