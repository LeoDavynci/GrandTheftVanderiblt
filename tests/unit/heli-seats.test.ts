import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { board, HELI_RIDERS, leave, padHeli, respawn, type HeliPose, type HeliState , myRole } from "../../src/net/heli";

const at: HeliPose = { x: 1, y: 50, z: 2, yaw: 0.5, vx: 3, vy: 0, vz: 1 };
const crew = (ids: number[]): HeliState => ids.slice(1).reduce((s, id) => board(s, id)!, board(padHeli(), ids[0]!)!);

describe("shared helicopter", () => {
  it("imports no engine, so the relay can use it", () => expect(readFileSync("src/net/heli.ts", "utf8")).not.toMatch(/@babylonjs/));

  it("first aboard flies, the next three ride, the fifth is refused", () => {
    const s = crew([1, 2, 3, 4]);
    expect(s).toMatchObject({ phase: "flying", pilot: 1, riders: [2, 3, 4] });
    expect(HELI_RIDERS).toBe(3);
    expect(board(s, 5)).toBeNull();
    expect(board(s, 2)).toBeNull(); // already in
  });

  it("a leaving pilot hands over to the first rider, keeping the pose", () => {
    const r = leave(crew([1, 2, 3]), 1, false, at);
    expect(r.takeover).toBe(2);
    expect(r.state).toEqual({ phase: "flying", pilot: 2, riders: [3], at });
  });

  it("a rider leaving changes nothing else", () => {
    const r = leave(crew([1, 2, 3]), 2, false, at);
    expect(r).toEqual({ state: { phase: "flying", pilot: 1, riders: [3], at: null }, takeover: 0 });
  });

  it("the last one out leaves it parked on the ground, or crashed in the air", () => {
    expect(leave(crew([1]), 1, true, at).state).toEqual({ phase: "parked", pilot: 0, riders: [], at });
    expect(leave(crew([1]), 1, false, at).state).toEqual({ phase: "wreck", pilot: 0, riders: [], at });
  });

  it("nobody can climb into a wreck, and it returns to the pad later", () => {
    const wreck = leave(crew([1]), 1, false, at).state;
    expect(board(wreck, 2)).toBeNull();
    expect(respawn(wreck)).toEqual(padHeli());
    expect(respawn(crew([1]))).toEqual(crew([1])); // only wrecks respawn
  });

  it("someone who drops off the network with no pose crashes it where it was last known", () => {
    expect(leave(crew([1]), 1, false, null).state.phase).toBe("wreck");
  });
});

describe("leaving", () => {
  it("does not climb back in on a state sent before the relay heard we left", () => {
    // A pilot and rider 2 both get out: the handoff to 2 arrives while 2's own leave is still on the way.
    const handoff = leave(board(board(padHeli(), 1)!, 2)!, 1, true, null).state;
    expect(myRole(handoff, 2, false).role).toBe("pilot");
    expect(myRole(handoff, 2, true)).toEqual({ role: "none", leaving: true });
    expect(myRole(leave(handoff, 2, true, null).state, 2, true)).toEqual({ role: "none", leaving: false });
  });
});
