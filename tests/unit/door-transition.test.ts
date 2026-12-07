import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { DoorTransition } from "../../src/systems/doorTransition";

describe("door transition", () => {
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
