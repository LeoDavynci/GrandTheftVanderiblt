import "./ui.css";
import { el } from "./dom";
import { playerColor, type OtherPlayer } from "./mapMath";

/** Who is in the room, shown beside the full map: you first, then the others with their map dot colour. */
export function buildRoster(you: string, others: readonly OtherPlayer[], youId = 0): HTMLElement {
  const box = el("div", "u-online");
  fillRoster(box, you, others, youId);
  return box;
}

/** Refill a roster box in place, so the open map can keep it current as players join and leave. */
export function fillRoster(box: HTMLElement, you: string, others: readonly OtherPlayer[], youId = 0): void {
  box.replaceChildren();
  el("div", "u-online-head", `ONLINE · ${others.length + 1}`, box);
  const me = el("div", "u-online-row you", "", box);
  el("i", "", "", me).style.background = youId ? playerColor(youId) : "#fff"; // the colour the others see you in
  me.append(document.createTextNode(`${you} (you)`));
  for (const o of others) {
    const row = el("div", "u-online-row", "", box);
    el("i", "", "", row).style.background = playerColor(o.id);
    row.append(document.createTextNode(o.name));
  }
}
