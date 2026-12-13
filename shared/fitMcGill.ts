import type { FeatureWindow, Massing, Slab, Volume } from "./buildingSpecs";

// McGill's long axis runs along w. The lawn and the mapped entrance walk lie on +u.
// Roof heights are relative to the lowest baked footprint vertex.
function gable(u: Volume["u"], w: Volume["w"], along: "u" | "w", eave: number, peak: number,
  options: Partial<Volume> = {}): Volume {
  return { u, w, roof: "gable", ridgeAlong: along, eave, ridge: peak - eave, roofColor: "slate",
    smoothRoof: true, floors: 3, bands: [], ...options };
}

const volumes: Volume[] = [
  // The uninterrupted north ridge meets the central cross wing, then continues to the south gable.
  gable([-184.88, -175.0], [-81.48, -57.86], "w", 11.75, 15.05),
  gable([-185.52, -174.99], [-57.88, -25.6], "w", 11.82, 15.04),
  gable([-185.88, -169.88], [-57.89, -47.96], "u", 12.02, 15.13, { fittedGableFront: true }),
  gable([-188.31, -169.63], [-25.78, -16.06], "u", 11.96, 15.16, { fittedGableFront: true }),
  // Two shallow lawn-facing cross gables mark the ends of the entrance bay.
  ...[-42.96, -30.8].map(w =>
    gable([-178.1, -174.62], [w - 1.48, w + 1.48], "u", 11.87, 13.52,
      { facade: "brick_alumni_lawn_plain" })),
  // Two smaller gabled roof lights face away from Alumni Lawn in the winter aerial.
  ...([[-184.86, -69.6], [-185.50, -36.45]] as const).map(([back, w]) =>
    gable([back + 0.12, back + 2.65], [w - 1.12, w + 1.12], "u", 12.48, 13.85,
      { y0: 11.88, facade: "brick_alumni_lawn_plain", floors: 1 })),
];

const windows: FeatureWindow[] = [];
// Each lawn-facing end has one vertical stack continuing into the gable.
for (const [u, w] of [[-169.88,-52.925],[-169.63,-20.92]] as const) {
  for (const y of [3.05,6.12,9.12,12.07]) {
    windows.push({ u, w, y, width: 1.55, height: 1.72, columns: 2, profile: "sash" });
  }
}

for (const w of [-42.96, -30.8]) {
  for (const y of [3.1, 6.48, 9.9]) {
    windows.push({ u: -174.62, w, y, width: 2.17, height: 1.62, columns: 3, profile: "sash" });
  }
}
for (const y of [6.48, 9.9]) {
  windows.push({ u: -174.99, w: -36.3, y, width: 2.28, height: 1.63, columns: 3, profile: "sash" });
}
for (const w of [-39.88, -32.96]) {
  for (const y of [3.1, 6.48, 9.9]) {
    for (const offset of [-0.40, 0.40]) {
      windows.push({ u: -174.99, w: w + offset, y, width: 0.62, height: 1.66, columns: 1, profile: "sash" });
    }
  }
}

const stacks: Slab[] = [];
for (const w of [-57.13, -25.27]) {
  // The two thin stacks interrupt the ridge and cast long shadows in the county image.
  stacks.push({ u: [-180.45, -179.43], w: [w - 0.62, w + 0.62], y0: 14.2, h: 2.95, brick: true, tone: "alumniBrick" },
    { u: [-180.54, -179.34], w: [w - 0.70, w + 0.70], y0: 17.04, h: 0.2, tone: "alumniBrick" });
}
// Raised twin roof openings on the north wing, with a masonry divider.
stacks.push({ u: [-178.83, -174.07], w: [-73.94, -67.62], y0: 11.6, h: 4.98, brick: true, tone: "alumniBrick" });
for (const w of [-72.3, -69.31]) {
  stacks.push({ u: [-178.49, -174.41], w: [w - 1.27, w + 1.27], y0: 16.58, h: 0.04, tone: "iron" });
}

const lawnTrim: Slab[] = [];
for (const [u, w] of [[-169.88, -52.925], [-169.63, -20.92]] as const) {
  // Broad pale aprons and projecting sills mark the middle two windows of each brick gable.
  for (const y of [6.12, 9.12]) {
    lawnTrim.push(
      { u: [u, u + 0.14], w: [w - 0.84, w + 0.84], y0: y - 0.40, h: 0.38, tone: "limestone" },
      { u: [u, u + 0.23], w: [w - 0.93, w + 0.93], y0: y - 0.09, h: 0.08, tone: "stone" },
    );
  }
}
for (const w of [-42.96, -30.8]) {
  lawnTrim.push({ u: [-174.62, -174.57], w: [w - 0.055, w + 0.055],
    y0: 12.23, h: 0.43, tone: "iron" });
}
// The green double door sits inside a pale rectangular surround on the lawn facade.
for (const w of [-37.54, -35.06]) {
  lawnTrim.push({ u: [-175, -174.78], w: [w - 0.12, w + 0.12], y0: 2.12, h: 2.87, tone: "limestone" });
}
lawnTrim.push(
  { u: [-175, -174.74], w: [-37.7, -34.9], y0: 4.99, h: 0.28, tone: "limestone" },
  { u: [-175, -174.67], w: [-37.83, -34.77], y0: 5.27, h: 0.11, tone: "stone" },
);

export const MCGILL: Massing = {
  grid: 58.1, baseH: 0.35, closedEaves: true, volumes, slabs: [...stacks, ...lawnTrim], featureWindows: windows,
  bayWidth: 3.75,
  doors: [{ paint: "green", u: -174.99, w: -36.3, width: 2.0, height: 2.55, y: 2.16 }],
  pavements: [{ tone: "terraceBrick", points: [
    [-175.03, -37.66], [-164.78, -37.36], [-164.78, -35.22], [-175.03, -34.94],
  ] }],
};
