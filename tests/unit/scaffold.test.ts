import { describe, expect, it } from "vitest";
import { addLandmark, addViews, codeNames, spotOf } from "../e2e/scaffold";

const spec = { family: "F3" as const, levels: 3, roof: "flat" as const, wall: "brick_red", parapet: false, parts: ["P01"] };
const source = [
  'import { A } from "./a";',
  "export const LANDMARKS: Record<string, Override> = {",
  '  "Old Hall": { family: "F1", recipe: "old", needsPhoto: true }, // note',
  '  "Done Hall": { family: "F1", recipe: "done", massing: A },',
  "};",
  "",
].join("\n");

describe("building fit scaffold", () => {
  it("makes safe code names", () => {
    expect(codeNames("Curb Center/John Seigenthaler Center").pascal).toBe("CurbCenterJohnSeigenthalerCenter");
    expect(codeNames("25th Avenue Garage")).toEqual({ pascal: "B25thAvenueGarage", constant: "B_25TH_AVENUE_GARAGE" });
  });

  it("measures the massing in its grid", () => {
    const massing = { grid: 10, volumes: [{ u: [0, 60], w: [0, 20], eave: 9, roof: "flat" }, { u: [20, 30], w: [20, 30], eave: 14, roof: "flat" }] } as const;
    expect(spotOf(massing as never)).toEqual({ grid: 10, u: 30, w: 15, reach: 60, height: 14 });
  });

  it("points an existing entry at the massing and marks the photo done", () => {
    const out = addLandmark(source, "Old Hall", "old", "OLD_HALL", "fitOldHall", spec);
    expect(out).toContain('"Old Hall": { family: "F1", recipe: "old", needsPhoto: false, massing: OLD_HALL }, // note');
    expect(out).toContain('import { OLD_HALL } from "./fitOldHall";');
  });

  it("adds a missing entry inside the block", () => {
    const out = addLandmark(source, "New Hall", "new", "NEW_HALL", "fitNewHall", spec);
    expect(out).toMatch(/"New Hall": \{ family: "F3", recipe: "new".*massing: NEW_HALL \},\n\};/);
  });

  it("refuses to replace a hand fit", () => {
    expect(() => addLandmark(source, "Done Hall", "done", "DONE_HALL", "fitDoneHall", spec)).toThrow(/already has a massing/);
  });

  it("spreads the new views into the list", () => {
    const out = addViews('import { A } from "./a";\nexport const VIEWS: View[] = [\n];\n', "NEW_HALL", "viewsNewHall");
    expect(out).toContain("VIEWS: View[] = [\n  ...NEW_HALL_VIEWS,");
    expect(out).toContain('import { NEW_HALL_VIEWS } from "./viewsNewHall";');
  });
});
