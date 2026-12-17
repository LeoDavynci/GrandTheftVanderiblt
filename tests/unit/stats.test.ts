import { describe, expect, it } from "vitest";
import { EventBus } from "../../src/core/events";
import { defaultSave, type SaveData } from "../../src/core/save";
import { mergeStats, statsOf, type Stats } from "../../src/core/stats";
import { StatsTracker } from "../../src/systems/stats";

function setup(save: SaveData, cloud: Stats | null | "down" = null, id: string | null = "me") {
  const writes: Stats[] = [], restored: (readonly string[])[] = [], at = { x: 0, z: 0 }, state = { swinging: false, playing: true, driving: false, own: true, speed: 0, height: 0 }, events = new EventBus();
  const account = {
    id,
    readStats: async () => { if (cloud === "down") throw new Error("no table"); return cloud; },
    writeStats: async (_id: string, s: Stats) => { writes.push(s); },
  };
  const tracker = new StatsTracker(save, account, () => {}, () => state.playing, () => at, () => ({ ...state }), (d) => restored.push(d), events);
  return { tracker, writes, restored, at, state, events };
}

describe("stats", () => {
  it("merges without losing anything", () => {
    expect(mergeStats({ timePlayedSec: 10, websSwung: 9, discovered: ["a", "b"] }, { timePlayedSec: 30, websSwung: 2, discovered: ["b", "c"], goldenSquirrels: [1] }))
      .toEqual(statsOf({ timePlayedSec: 30, websSwung: 9, discovered: ["a", "b", "c"], goldenSquirrels: [1] }));
  });

  it("counts time, distance and each new swing only while playing, and ignores jumps", () => {
    const save = defaultSave(), t = setup(save, null, null);
    t.tracker.update(1); t.at.x = 5; t.tracker.update(1); t.at.x = 900; t.tracker.update(1);
    t.state.swinging = true; t.tracker.update(1); t.tracker.update(1);
    t.state.playing = false; t.at.x = 905; t.tracker.update(100);
    expect(statsOf(save)).toMatchObject({ timePlayedSec: 5, distanceM: 5, websSwung: 1 });
    expect(t.tracker.state).toBe("guest");
  });

  it("counts only bonks the player landed, and crashes only while driving", () => {
    const save = defaultSave(), t = setup(save, null, null);
    t.events.emit("bop", { slap: true }); t.events.emit("bop", { slap: false, mine: true });
    t.events.emit("crash", { x: 0, z: 0, force: 1 });
    t.state.driving = true; t.events.emit("crash", { x: 0, z: 0, force: 1 }); t.events.emit("crash", { x: 0, z: 0, force: 1 });
    t.tracker.update(2); t.events.emit("crash", { x: 0, z: 0, force: 1 });
    expect(statsOf(save)).toMatchObject({ bonks: 1, crashes: 2 });
  });

  it("keeps the fastest speed and highest point, but not from the helicopter", () => {
    const save = defaultSave(), t = setup(save, null, null);
    Object.assign(t.state, { speed: 20, height: 12 }); t.tracker.update(1);
    Object.assign(t.state, { speed: 5, height: 1 }); t.tracker.update(1);
    Object.assign(t.state, { own: false, speed: 60, height: 200 }); t.tracker.update(1);
    expect(statsOf(save)).toMatchObject({ topSpeedMps: 20, highestM: 12 });
  });

  it("combines this browser with the account and writes back", async () => {
    const save = { ...defaultSave(), discovered: ["here"], websSwung: 4 };
    const t = setup(save, statsOf({ discovered: ["there"], websSwung: 7 }));
    await t.tracker.flush();
    expect(t.writes).toEqual([statsOf({ discovered: ["here", "there"], websSwung: 7 })]);
    expect(t.restored).toEqual([["here", "there"]]);
    expect(t.tracker.state).toBe("saved");
    expect(save.statsOwner).toBe("me");
  });

  it("writes nothing when the account cannot be read", async () => {
    const save = { ...defaultSave(), discovered: ["here"] };
    const t = setup(save, "down");
    await t.tracker.flush();
    expect(t.writes).toEqual([]);
    expect(save.discovered).toEqual(["here"]);
    expect(t.tracker.state).toBe("failed");
  });

  it("does not give another player's progress to this account", async () => {
    const save = { ...defaultSave(), discovered: ["theirs"], websSwung: 50, statsOwner: "someone else" };
    const t = setup(save, statsOf({ discovered: ["mine"] }));
    await t.tracker.flush();
    expect(save.discovered).toEqual(["mine"]);
    expect(save.websSwung).toBe(0);
  });
});
