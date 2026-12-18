import type { Massing, SlabTone, Slab, FittedBeam } from "../buildingSpecs";
import { windowFrame } from "./windowFrame";

// Positions are in each house's survey grid. Wall offsets are positive toward the exterior.
export function houseDetails() {
  const slabs: Slab[] = [],
    beams: FittedBeam[] = [],
    doors: NonNullable<Massing["doors"]> = [],
    windowCuts: NonNullable<Massing["windowCuts"]> = [];
  function box(
    u: number,
    w: number,
    y0: number,
    a: number,
    b: number,
    h: number,
    tone: SlabTone = "white",
    turn = 0,
  ) {
    const slab: Slab = {
      u: [u - a / 2, u + a / 2],
      w: [w - b / 2, w + b / 2],
      y0,
      h,
      tone,
    };
    if (turn) slab.turn = turn;
    slabs.push(slab);
    return slab;
  }
  function beam(
    from: FittedBeam["from"],
    to: FittedBeam["to"],
    width: number,
    tone: SlabTone = "iron",
    depth = width,
  ) {
    beams.push({ from, to, width, depth, tone });
  }
  function column(u: number, w: number, y: number, h: number, d: number) {
    // Four intersecting strips make a sixteen-sided shaft.
    for (let i = 0; i < 4; i++)
      box(u, w, y, d, d * Math.tan(Math.PI / 16), h, "white", 22.5 * i);
    for (let i = 0; i < 4; i++)
      box(u, w, y, d * Math.tan(Math.PI / 16), d, h, "white", 22.5 * i);
  }
  function wall(axis: "u" | "w", plane: number, flip = false) {
    const sign = flip ? -1 : 1;
    function point(x: number, y: number, d: number): FittedBeam["from"] {
      const p = plane + sign * d;
      return axis === "w" ? [x, p, y] : [p, x, y];
    }
    function panel(
      x: number,
      y: number,
      a: number,
      h: number,
      t: SlabTone,
      d = 0.04,
      b = 0.09,
    ) {
      const [u, w] = point(x, y, d);
      return box(u, w, y, axis === "w" ? a : b, axis === "w" ? b : a, h, t);
    }
    function window(
      x: number,
      y: number,
      a: number,
      h: number,
      glass: SlabTone = "garlandPane",
      trim: SlabTone = "white",
    ) {
      windowFrame(
        windowCuts,
        panel,
        axis,
        plane,
        x,
        y,
        a,
        h,
        trim,
        glass,
        0.115,
      );
      panel(x, y - 0.07, a + 0.09, 0.08, trim, -0.02, 0.215);
    }
    function door(
      x: number,
      y: number,
      width: number,
      double = true,
      glass: SlabTone = "garlandPane",
    ) {
      const [u, w] = point(x, y, 0);
      doors.push({ axis, flip, u, w, y, width, height: 2.32, visual: false });
      panel(x, y, width + 0.16, 2.42, "white");
      for (const side of double ? [-1, 1] : [0]) {
        const a = double ? width / 2 : width,
          c = x + (side * a) / 2;
        panel(c, y, a - 0.02, 2.32, "limestone", 0.09, 0.04);
        panel(c, y + 0.055, a - 0.08, 2.22, "white", 0.116, 0.025);
        panel(c, y + 0.85, a - 0.19, 1.31, glass, 0.135, 0.03);
        if (double) panel(c, y + 0.15, a - 0.19, 0.61, glass, 0.135, 0.03);
        panel(
          c - (side || 1) * (a / 2 - 0.11),
          y + 0.93,
          0.045,
          0.36,
          "garlandMetal",
          0.19,
          0.09,
        );
      }
    }
    function round(x: number, y: number, r: number, glass: SlabTone) {
      const n = 24;
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * Math.PI) / n,
          b = ((i + 1) * 2 * Math.PI) / n;
        beam(
          point(x + r * Math.cos(a), y + r * Math.sin(a), 0.083),
          point(x + r * Math.cos(b), y + r * Math.sin(b), 0.083),
          0.085,
          "white",
          0.105,
        );
        const v = ((i + 0.5) * 2) / n - 1;
        panel(
          x,
          y + r * (v - 1 / n),
          2 * r * Math.sqrt(1 - v * v),
          (2 * r) / n + 0.001,
          glass,
          0.025,
          0.045,
        );
      }
    }
    return { panel, window, door, point, round };
  }
  return { slabs, beams, windowCuts, doors, box, wall, column, beam };
}
