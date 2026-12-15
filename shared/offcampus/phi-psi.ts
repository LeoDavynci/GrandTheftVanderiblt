import type { Override, Slab, SlabTone } from "../buildingSpecs";

// 2400E Vanderbilt Place. The lawn falls toward -u, exposing the lower
// court. The long glass wall faces +w and steps back at the entrance.
const slabs: Slab[] = [];
function box(u: number, endU: number, w: number, endW: number, bottom: number, top: number, tone: SlabTone) {
  slabs.push({ u: [u, endU], w: [w, endW], y0: bottom, h: top - bottom, tone });
}

const deck = 2.85;
const steel = "stadiumCharcoal";
const glass = "stadiumGlass";

// Thin folded fascia, pale soffit, exposed steel posts and transverse seams.
box(-342.35, -318.7, -33.2, -14.65, 6.42, 6.56, steel);
box(-342.3, -318.75, -21.3, -14.7, 6.35, 6.42, "stadiumSoffit");
for (const u of [-342, -338, -334, -330, -326, -322, -319]) {
  box(u - 0.06, u + 0.06, -15.1, -14.98, u < -333 ? -0.35 : deck, 6.4, steel);
  box(u - 0.04, u + 0.04, -21.2, -14.7, 6.28, 6.36, steel);
}

// Ribbon glazing over the exposed concrete basement and the recessed lobby.
function curtain(start: number, end: number, face: number, bottom: number, top: number, bays: number) {
  box(start, end, face, face + 0.06, bottom, top, glass);
  for (let i = 0; i <= bays; i++) {
    const u = start + (end - start) * i / bays;
    box(u - 0.038, u + 0.038, face + 0.06, face + 0.16, bottom, top, steel);
  }
  for (const y of [bottom, top - 0.08, top - 0.83]) {
    box(start, end, face + 0.06, face + 0.15, y, y + 0.08, steel);
  }
}
curtain(-342, -332.8, -18, deck, 6.35, 6);
curtain(-341.9, -335.7, -18, 0.68, 2.43, 6);
curtain(-332.8, -330.1, -21, deck, 6.35, 2);
curtain(-327.9, -319, -21, deck, 6.35, 6);
box(-332.81, -332.71, -21, -18, deck, 6.35, "recGlass");
box(-342, -332.8, -18.12, -17.8, 2.46, deck, "libraryConcrete");

// The west bay projects through both storeys. Its canopy returns to a buff brick fin.
box(-343.2, -342, -27.35, -22.7, 0, 6.15, glass);
box(-343.64, -341.95, -27.75, -19, 6.08, 6.31, steel);
box(-343.52, -342, -27.8, -27.38, -0.45, 6.65, "blairBuff");
box(-343.55, -342, -27.4, -22.46, 2.78, 3.12, steel);
for (const w of [-27.32, -26.16, -25, -23.84, -22.71]) {
  box(-343.29, -343.19, w - 0.045, w + 0.045, 0, 6.09, steel);
}
for (const w of [-27.36, -22.76]) {
  box(-343.23, -342, w, w + 0.07, 0, 6.09, steel);
}
for (const [start, end] of [[-33, -27.8], [-22.69, -18]] as const) {
  slabs.push({ u: [-342.12, -342], w: [start, end], y0: -0.5, h: 3.35, tone: "stone", facade: "stone_kirkland_plain" });
}

// Split retaining walls leave the central stair and its landing clear.
slabs.push({ u: [-332.8, -319], w: [-21, -14.55], y0: 0, h: deck, tone: "paving", facadeGrade: true });
for (const [start, end] of [[-332.8, -330.65], [-327.35, -319]] as const) {
  slabs.push({ u: [start, end], w: [-14.6, -14.28], y0: 0, h: deck, tone: "stone", facade: "stone_kirkland_plain" });
}
for (const w of [-12.8, -10.9]) {
  slabs.push({ u: [-326.9, -317], w: [w, w + 0.35], y0: 0, h: w < -12 ? 2.22 : 1.61, tone: "stone", facade: "stone_kirkland_plain" });
}

// Narrow ceiling panels under the main canopy.
for (const u of [-340, -337, -334, -325, -322]) {
  box(u - 0.52, u + 0.52, -17.5, -17.08, 6.31, 6.35, "stadiumWhite");
}
// Dark nosings keep individual steps readable in direct sun.
for (let i = 0; i < 11; i++) {
  const edge = -14.55 + 2 + i * 0.36;
  const height = deck - i * (deck - 0.92) / 11;
  box(-330.625, -327.375, edge - 0.045, edge + 0.012, height - 0.035, height + 0.005, "olinShade");
}
for (const [start, end] of [[-332.8, -330.65], [-327.35, -319]] as const) {
  box(start, end, -14.64, -14.24, deck - 0.06, deck + 0.04, "libraryConcrete");
}
for (const w of [-12.8, -10.9]) {
  const y = w < -12 ? 2.22 : 1.61;
  box(-326.95, -316.95, w - 0.04, w + 0.39, y - 0.05, y + 0.055, "libraryConcrete");
}

export const PHI_PSI = {
  family: "F9", recipe: "greek-vandy", levels: 2, floorHeight: 3.2, wall: "brick_college",
  roof: "flat", parapet: false, parts: [], confidence: "medium", needsPhoto: false,
  massing: {
    grid: 58.9, slabs,
    volumes: [
      { u: [-342, -319], w: [-33, -21], eave: 6.4, roof: "flat", solidWall: "stadiumTan", plainRoof: true },
      { u: [-342, -332.8], w: [-21, -18], eave: 6.4, roof: "flat", solidWall: "stadiumTan", plainRoof: true },
    ],
    doors: [{ axis: "w", u: -329, w: -21, y: deck, width: 2.18, height: 2.68, glazed: true, storefront: true }],
    stairs: [{ axis: "w", u: -329, w: -14.55, y0: 0.92, rise: deck - 0.92, risers: 11,
      width: 3.25, minW: 3.25, tread: 0.36, bare: true, tone: "libraryConcrete", rails: true }],
    shrubs: [
      ...[-326, -324.7, -323.4, -322, -320.6, -319.3].map((u) =>
        ({ u, w: -13.55, size: [1.65, 1.04, 1.45] as [number, number, number] })),
      ...[-31, -29.5, -23, -21.4, -19.8].map((w) =>
        ({ u: -353.6, w, size: [1.65, 1.55, 1.7] as [number, number, number] })),
    ],
    fences: [
      { points: [[-332.72, -18], [-332.72, -14.45], [-330.66, -14.45]], height: 1.05, pitch: 0.14, y: deck },
      { points: [[-327.34, -14.45], [-319, -14.45]], height: 1.05, pitch: 0.14, y: deck },
      { points: [[-342, -33], [-353, -33], [-353, -27]], height: 2, pitch: 0.16 },
      { points: [[-353, -25], [-353, -18], [-342, -18]], height: 2, pitch: 0.16 },
    ],
    groundPaint: [
      { points: [[-336, -9.1], [-317, -9.1], [-317, -4], [-336, -4]], tone: "paving", layer: 1, paved: true },
      { points: [[-353, -33], [-342, -33], [-342, -18], [-353, -18]], tone: "recTurf", layer: 1 },
    ],
    signs: [{ u: -342.14, w: -20.8, flip: true, y0: 4.18, width: 1.91, height: 0.76,
      text: "ΦΚΨ", bg: "#e6dac2", fg: "#292524" }],
  },
} satisfies Override;
