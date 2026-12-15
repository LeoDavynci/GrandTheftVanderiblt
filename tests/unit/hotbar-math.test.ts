import { describe, expect, it } from "vitest";
import { activeMode, SLOTS, slotForCode, slotNumber, targetMode, type ModeState } from "../../src/ui/hotbarMath";

const idle: ModeState = { squirrel: false, ride: null, drone: false, swing: false };

describe("hotbar math", () => {
  it("numbers the seven slots 1 to 7 in order", () => {
    expect(SLOTS.map(slotNumber)).toEqual(["1", "2", "3", "4", "5", "6", "7"]);
    expect(SLOTS.map((s) => s.id)).toEqual(["walk", "bike", "squirrel", "car", "scooter", "drone", "swing"]);
  });
  it("finds a slot by key code", () => {
    expect(slotForCode("Digit4")?.id).toBe("car");
    expect(slotForCode("KeyA")).toBeUndefined();
  });
  it("picks the active slot, with a ride or flight beating the swing switch", () => {
    expect(activeMode(idle)).toBe("walk");
    expect(activeMode({ ...idle, swing: true })).toBe("swing");
    expect(activeMode({ ...idle, ride: "car", swing: true })).toBe("car");
    expect(activeMode({ ...idle, squirrel: true })).toBe("squirrel");
    expect(activeMode({ ...idle, drone: true, ride: "bike" })).toBe("drone");
  });
  it("pressing the active slot again goes back on foot", () => {
    expect(targetMode("bike", "bike")).toBe("walk");
    expect(targetMode("bike", "car")).toBe("car");
    expect(targetMode("walk", "walk")).toBe("walk");
  });
});
