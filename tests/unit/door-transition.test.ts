import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { DoorTransition } from "../../src/systems/doorTransition";

describe("door transition", () => {
  it("holds black and moves only once while the destination is loading", () => {
    const fades: boolean[] = [];
    let ready = false, moves = 0;
    const transition = new DoorTransition({ dolly: () => {}, fade: (on) => fades.push(on), ready: () => ready });
    transition.start(() => { moves++; });
    for (let i = 0; i < 180; i++) transition.update(1 / 60);
    expect(moves).toBe(1);
    expect(transition.busy).toBe(true);
    expect(fades).toEqual([true]);
    ready = true;
    for (let i = 0; i < 90; i++) transition.update(1 / 60);
    expect(fades).toEqual([true, false]);
    expect(transition.busy).toBe(false);
    expect(moves).toBe(1);
  });

  it("zooms in, goes black before moving you, then clears and zooms back out", () => {
    const log: string[] = [];
    let dolly = 1;
    const t = new DoorTransition({ dolly: (s) => { dolly = s; }, fade: (on) => log.push(on ? "black" : "clear") });
    t.start(() => log.push(`move at ${dolly.toFixed(2)}`));
    for (let i = 0; i < 200 && t.busy; i++) t.update(1 / 60);
    expect(log).toEqual(["black", `move at ${CONFIG.entrances.transition.dolly.toFixed(2)}`, "clear"]);
    expect(dolly).toBe(1);
    expect(t.busy).toBe(false);
  });
});
