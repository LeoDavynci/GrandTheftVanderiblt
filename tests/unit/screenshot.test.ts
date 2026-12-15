import { describe, expect, it } from "vitest";
import { screenshotName } from "../../src/systems/screenshot";

describe("screenshot", () => {
  it("names the file by local date and time", () => {
    expect(screenshotName(new Date(2026, 0, 5, 9, 3, 7), "campus")).toBe("campus-2026-01-05-09-03-07.png");
  });
});
