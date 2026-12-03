import { describe, expect, it } from "vitest";
import { compass, formatTime, nearestIndex, routeOrder } from "../../src/modes/run";

describe("run helpers", () => {
  it("formats time", () => {
    expect(formatTime(0)).toBe("0:00.0");
    expect(formatTime(75.34)).toBe("1:15.3");
    expect(formatTime(-2)).toBe("0:00.0");
  });
  it("orders a route nearest first", () => {
    const pts = [{ x: 100, z: 0 }, { x: 10, z: 0 }, { x: 50, z: 0 }];
    expect(routeOrder({ x: 0, z: 0 }, pts)).toEqual([1, 2, 0]);
    expect(routeOrder({ x: 0, z: 0 }, [])).toEqual([]);
  });
  it("gives compass labels", () => {
    const o = { x: 0, z: 0 };
    expect(compass(o, { x: 0, z: 5 })).toBe("N");
    expect(compass(o, { x: 5, z: 5 })).toBe("NE");
    expect(compass(o, { x: -5, z: 0 })).toBe("W");
    expect(compass(o, { x: 0, z: -5 })).toBe("S");
  });
  it("finds the nearest point", () => {
    expect(nearestIndex({ x: 0, z: 0 }, [{ x: 9, z: 0 }, { x: 2, z: 0 }])).toBe(1);
    expect(nearestIndex({ x: 0, z: 0 }, [])).toBe(-1);
  });
});
