import type { ArchHood, Boulder, FeatureWindow, FittedDoor, Massing, Pavement, Slab, SlabTone, Volume } from "./buildingSpecs";

// Featheringill / Jacobs, way/178414029. Grid 5.9, u north and w east. The SmartComp plan
// registers at the two ends of Jacobs and the north court recess. Heights are above the
// lowest baked footprint vertex. Roof breaks measured in bldg05 and the full surface model.
const floor = 2.05;
const pitch = { roof: "gable", roofColor: "slateBlue", ridgeAlong: "u", fineSeams: true } as const;
const cross = { ...pitch, ridgeAlong: "w" } as const;
const flat = { roof: "flat", roofColor: "membrane" } as const;
const volumes: Volume[] = [
  { u: [-423.9, -369.8], w: [-39.1, -18.1], eave: 10.5, ridge: 4.4, ...pitch },
  { u: [-427.3, -423.9], w: [-34.8, -24.9], eave: 10.1, ridge: 2.9, ...pitch },
  { u: [-407.1, -369.8], w: [-18.1, -15.3], eave: 9.8, ...flat },
  // South bar. The wide louvered monitor is set back from the brick cornice.
  { u: [-408, -388.5], w: [-15.3, 29.2], eave: 15.65, ridge: 4.25, ...cross },
  { u: [-407, -389.5], w: [-9.5, 23.5], y0: 15.65, eave: 18.85, ridge: 1.1, solidWall: "stadiumCharcoal", ...cross },
  { u: [-388.5, -367.3], w: [-15.3, 29.2], eave: 15.1, coping: true, ...flat },
  { u: [-377, -362.45], w: [-15.4, -10], eave: 15.3, ridge: 3.6, ...cross },
  { u: [-369.8, -367.3], w: [-20.3, -15.4], eave: 9.8, ...flat },
  // The short cross gable joins the Jacobs ridge. Both ends of the link are brick.
  { u: [-404.6, -370.3], w: [29.2, 36.4], eave: 13.7, ...flat },
  { u: [-402, -391.3], w: [29.2, 44.4], y0: 13.7, eave: 16.25, ridge: 1.65, ...cross },
  { u: [-403.7, -309.6], w: [36.4, 52.8], eave: 14.6, ridge: 3.4, ...pitch },
  { u: [-322.6, -315.5], w: [52.8, 56], eave: 14.9, ridge: 1.1, ...cross },
  // The square shaft steps back at the belt course and once more at the open parapet.
  { u: [-409.7, -403.7], w: [36.4, 42.4], y0: 7.05, eave: 17.05, ...flat },
  { u: [-409.4, -404], w: [36.7, 42.1], y0: 17.05, eave: 26.1, roof: "flat", roofColor: "gravel" },
];

type Range = [number, number];
const slabs: Slab[] = [];
const windows: FeatureWindow[] = [];
const hoods: ArchHood[] = [];
function box(u: Range, w: Range, y0: number, h: number, tone: SlabTone) {
  slabs.push({ u, w, y0, h, tone });
}
const span = (center: number, width: number): Range => [center - width / 2, center + width / 2];
const bays = (start: number, end: number, count: number) =>
  Array.from({ length: count }, (_, i) => start + (end - start) * (i + 0.5) / count);
type Face = "north" | "east" | "south" | "west";
function face(side: Face, plane: number, center: number): Pick<FeatureWindow, "u" | "w" | "axis" | "flip"> {
  return side === "north" || side === "south"
    ? { u: plane, w: center, flip: side === "south" }
    : { u: center, w: plane, axis: "w", flip: side === "west" };
}
function light(side: Face, plane: number, center: number, y: number, width: number, height: number,
  columns: number, transomFraction: number, arch?: number) {
  windows.push({ ...face(side, plane, center), y, width, height, columns, transomFraction, arch,
    trimTone: "bensonTrim", glassTone: "glass", depth: 0.075 });
}

// Hardaway south elevation. Paired upper sashes, four lights below and a pale square
// above each pair. Downpipes separate the bays. Relief and frame sizes are photo estimates.
for (const w of bays(-15.3, 29.2, 7)) {
  if (Math.abs(w - 6.95) > 0.01) {
    light("south", -408, w, 2.47, 4.15, 3.2, 4, 0.69);
    box([-408.25, -408], span(w, 4.26), 2.44, 0.13, "limestone");
  }
  for (const y of [6.62, 10.73]) for (const offset of [-1.24, 1.24])
    light("south", -408, w + offset, y, 1.65, 3.14, 2, 0.21);
  box([-408.09, -408], span(w, 0.9), 14.02, 0.86, "limestone");
  box([-408.13, -408.09], span(w, 0.62), 14.15, 0.6, "stone");
}
for (let i = 1; i < 7; i++) {
  const w = -15.3 + i * 44.5 / 7;
  box([-408.15, -408], span(w, 0.13), 1.4, 14.25, "calhounJamb");
  box([-408.22, -408], span(w, 0.32), 14.6, 0.35, "ribConcrete");
}
box([-408.22, -408], [-15.3, 29.2], 15.32, 0.25, "ribConcrete");
for (const u of [-407, -389.5]) {
  const front: Range = u === -407 ? [u - 0.08, u] : [u, u + 0.08];
  if (u === -407) {
    for (const y of bays(16, 18.8, 14)) box(front, [-9.5, 23.5], y, 0.07, "slate");
  } else {
    box(front, [-9.5, 23.5], 16.03, 2.76, "glass");
    for (const y of [16.1, 18, 18.72]) box([u, u + 0.12], [-9.5, 23.5], y, 0.09, "limestone");
  }
  for (let i = 0; i <= 10; i++)
    box([u - 0.14, u + 0.14], span(-9.3 + 3.26 * i, 0.4), 15.9, 2.95, "limestone");
}
for (const u of [-382.5, -373.6]) for (const w of [0, 10, 20]) {
  box(span(u, 2.1), span(w, 2.1), 15.1, 0.55, "towerConcrete");
  box(span(u, 1.7), span(w, 1.7), 15.65, 0.08, "slate");
}
box([-391, -376], [31.6, 33.6], 13.7, 1.75, "towerConcrete");
for (const u of [-374, -372]) box(span(u, 1.4), [31.6, 33.6], 13.7, 1.2, "slate");

// Tower. One recessed panel on each exposed face, with the limestone hood
// springing above a pair of tall lights. All five rows of three sit above the belt.
for (const side of ["south", "west", "east", "north"] as const) {
  const center = side === "south" || side === "north" ? 39.4 : -406.7;
  const plane = { south: -409.7, west: 36.4, east: 42.4, north: -403.7 }[side];
  const shaft = { south: -409.4, west: 36.7, east: 42.1, north: -404 }[side];
  for (const y of bays(17.45, 25.1, 5)) for (const offset of [-1.4, 0, 1.4]) {
    const p = face(side, shaft, center + offset);
    const strip = span(center + offset, 0.99);
    const depth = span(shaft, 0.15);
    const alongU = p.axis === "w";
    const u = alongU ? strip : depth, w = alongU ? depth : strip;
    box(u, w, y - 0.53, 1.06, "limestone");
    const pane = span(center + offset, 0.85), out = span(shaft, 0.18);
    box(alongU ? pane : out, alongU ? out : pane, y - 0.41, 0.89, "glass");
  }
  if (side === "north") continue;
  hoods.push({ ...face(side, plane, center), y: 12.3, width: 3.56, height: 2.5,
    ring: true, frame: 0.27, frameTone: "limestone", ringLines: { tone: "ribConcrete", outer: 0.055, inner: 0.09, shade: 0.1 } });
  for (const d of [-0.56, 0.56]) light(side, plane, center + d, 8.58, 0.94, 3.32, 1, 0.16);
  for (const d of [-2.27, 2.27]) {
    const strip = span(center + d, 0.93), out = span(plane, 0.52);
    const u = side === "south" ? out : strip, w = side === "south" ? strip : out;
    box(u, w, 7.05, 3.47, "terracotta");
    box(u, w, 10.52, 0.39, "limestone");
  }
}
box([-409.77, -403.66], [36.33, 42.47], 16.86, 0.23, "limestone");
box([-409.46, -403.94], [36.64, 42.16], 25.95, 0.15, "limestone");
for (const d of [-2.14, 2.14]) {
  for (const [u, w] of [[span(-406.7 + d, 0.26), span(39.4, 4.54)], [span(-406.7, 4.02), span(39.4 + d, 0.26)]] as const) {
    box(u, w, 26.1, 0.78, "terracotta");
    box(u, w, 26.88, 0.12, "limestone");
  }
}
for (const u of [-409, -404.4]) for (const w of [37.1, 41.7]) {
  box(span(u, 1.42), span(w, 1.42), floor, 3.35, "limestone");
  for (const y of [2.87, 3.71, 4.55]) box(span(u, 1.44), span(w, 1.44), y, 0.028, "stone");
  box(span(u, 1.4), span(w, 1.4), 5.4, 1.65, "terracotta");
}
// Continuous brick spandrel between the back piers above the glazed entry.
box([-403.78, -403.68], [37.8, 41], floor + 3.18, 7.05 - (floor + 3.18), "terracotta");
box([-409.75, -409.45], [37.8, 41], 6.78, 0.32, "limestone");
// The low wall returns beside the western pier. A second seat wall edges the plaza.
box([-412.35, -411.97], [43.5, 53.2], 1.55, 1.04, "terracotta");
box([-412.42, -411.91], [43.45, 53.25], 2.59, 0.1, "limestone");
box([-413.5, -409.7], [36.64, 37.1], 1.6, 0.88, "terracotta");
box([-413.55, -409.7], [36.59, 37.15], 2.48, 0.12, "limestone");

// North court and the two returns flanking the cafe door.
for (const w of bays(-10, 29.2, 7)) {
  light("north", -367.3, w, 2.56, 3.95, 3.01, 4, 0.68);
  for (const y of [6.58, 10.64]) for (const d of [-1.14, 1.14])
    light("north", -367.3, w + d, y, 1.61, 3.05, 2, 0.22);
  box([-367.3, -367.2], span(w, 0.8), 13.96, 0.78, "limestone");
}
for (const side of ["north", "south"] as const) {
  const u = side === "north" ? -370.3 : -404.6;
  light(side, u, 32.8, 6.19, 4.16, 3.08, 4, 0.2);
  light(side, u, 32.8, 10.01, 4.16, 3.08, 3, 0.2);
  if (side === "south") light(side, u, 32.8, 2.4, 4.16, 3.02, 4, 0.68);
  // The short return by the café is solid brick at the bin, with windows only above.
  if (side === "south") light("east", 29.2, u - 1.7, 2.42, 1.68, 3, 2, 0.21);
  for (const y of [6.54, 10.68]) light("east", 29.2, u + (side === "north" ? 1.5 : -1.7), y, 1.68, 3, 2, 0.21);
}

// Jacobs Hall: broad arched lights only face east. The court side has rectangular
// casements and a stairwell at the ramp entrance. The south gable is mostly brick.
for (const u of bays(-403.7, -309.6, 22)) {
  if (u < -323.4 || u > -314.6) {
    if (Math.abs(u + 336.1) > 3) light("east", 52.8, u, 2.41, 2.72, 3.48, 3, 0.2, 0.98);
    for (const y of [6.95, 10.91]) light("east", 52.8, u, y, 3.48, 2.65, 3, 0);
  }
}
for (const u of bays(-370.3, -309.6, 14)) {
  if (Math.abs(u + 342.12) < 1) {
    light("west", 36.4, u, 2.8, 2.2, 10.48, 2, 0.48);
    continue;
  }
  if (Math.abs(u + 337.5) > 3 && Math.abs(u + 317.6) > 3) light("west", 36.4, u, 2.52, 3.38, 3.13, 3, 0.7);
  if (u < -359.2) box(span(u, 3.48), [36.14, 36.4], 2.49, 0.13, "limestone");
  for (const y of [6.91, 10.91]) light("west", 36.4, u, y, 3.38, 2.68, 3, 0.2);
}
for (const u of bays(-403.7, -309.6, 11)) {
  if ((u < -323.4 || u > -314.6) && Math.abs(u + 336.1) > 2.5) box(span(u, 0.12), [52.8, 52.95], 1.2, 13.4, "calhounJamb");
}
light("south", -403.7, 49.15, 2.43, 5.26, 3.15, 5, 0.36);
for (const y of [6.92, 10.86]) light("south", -403.7, 44.72, y, 1.36, 2.82, 2, 0.23);
for (const w of [43.71, 44.6, 45.49]) box([-403.87, -403.79], span(w, 0.45), 15.18, 0.95, "olinGlass");
for (const w of [39.2, 44.6, 50]) for (const y of [2.45, 6.92, 10.86])
  light("north", -309.6, w, y, 3.2, 2.7, 3, 0.23);

// Lower west laboratories and end stair. Window counts on the service faces
// are estimated from partially obscured views. Keep a clear opening at the dock.
for (const u of bays(-423.9, -369.8, 12)) {
  for (const y of [2.14, 5.13, 8.09]) {
    if (y > 5 || Math.abs(u + 397) > 4) light("west", -39.1, u, y, 3.05, 1.92, 3, 0.66);
    if (u < -407.8) light("east", -18.1, u, y, 3.05, 1.92, 3, 0.66);
  }
}
for (const y of [2.14, 5.13, 8.09]) {
  for (const w of [-36.8, -21.6]) light("south", -423.9, w, y, 2.8, 1.92, 3, 0.66);
  for (const w of [-36.1, -31.6, -27.1, -22.6]) light("north", -369.8, w, y, 2.9, 1.92, 3, 0.66);
  if (y > 5) light("south", -427.3, -29.85, y, 3.25, 1.95, 3, 0.64);
}
for (const y of [3.15, 7.3, 11.45]) light("north", -362.45, -12.7, y, 2.2, 2.73, 2, 0.34);
box([-399.5, -394.5], [-39.24, -39.1], 1.2, 3.7, "slate");
for (const y of bays(1.4, 4.9, 10)) box([-399.5, -394.5], [-39.28, -39.24], y, 0.04, "olinGlass");
box([-400, -394], [-42, -39.1], 4.95, 0.25, "olinGlass");
slabs.push({ u: [-400, -394], w: [-42, -39.1], y0: 1.9, h: 0.15, tone: "patio", foundation: true, facadeGrade: true });

const store = { y: floor, width: 2.03, height: 3.08, glazed: true, storefront: "ivory" } as const;
const doors: FittedDoor[] = [
  { ...store, ...face("south", -403.7, 39.4), width: 1.75 },
  { ...store, ...face("north", -370.3, 32.8), width: 2.36 },
  { ...store, ...face("south", -408, 6.95), width: 2.35 },
  { ...face("south", -407.1, -16.7), y: floor, width: 1.75, height: 2.7, glazed: true },
  { ...store, ...face("north", -367.3, -17.85), width: 1.76, height: 2.94, storefront: "double" },
  { ...store, ...face("west", 36.4, -337.5) },
  { ...store, ...face("east", 52.8, -336.1) },
  { ...face("west", 36.4, -317.6), y: 1.44, width: 1.86, height: 2.7, glazed: true },
  { ...face("south", -427.3, -29.85), y: floor, width: 1.93, height: 2.7, glazed: true },
];
// Bryan approach: the upper stair light lines up with the doors between two lanterns.
light("north", -367.3, -17.85, 5.83, 2.08, 3.03, 2, 0.21);
for (const sign of [-1, 1]) {
  box([-367.3, -367.07], span(-17.85 + sign * 1.05, 0.14), floor, 3.04, "limestone");
  const w = -17.85 + sign * 1.69;
  box([-367.3, -367.07], span(w, 0.27), 5.02, 1.06, "iron");
  box([-367.07, -367.01], span(w, 0.17), 5.17, 0.76, "white");
}
box([-367.3, -367.07], span(-17.85, 2.24), 5.09, 0.16, "limestone");
light("west", -15.4, -363.65, 4.07, 1.42, 2.58, 2, 0.22);
box([-367.1, -366.14], [-15.46, -15.4], floor, 2.43, "door");
box([-366.34, -366.25], [-15.55, -15.46], 2.98, 0.16, "stone");
box([-362.45, -362.31], span(-10.43, 0.14), -0.2, 15.5, "calhounJamb");
slabs.push(
  { u: [-362.43, -361.86], w: [-14.43, -13.86], onGround: true, h: 0.87, tone: "stone" },
  { u: [-362.45, -361.84], w: [-14.45, -13.84], onGround: true, rise: 0.87, h: 0.16, tone: "iron" },
);

for (const [u, y] of [[-365.75, 3], [-364.15, 2.11], [-362.55, 1.22]] as const) {
  box(span(u, 0.05), [-15.52, -15.4], y - 0.03, 0.05, "iron");
  box(span(u, 0.05), span(-19.76, 0.05), y - 0.76, 0.76, "iron");
}
// Rain leader on the Jacobs return and the narrow litter bin by the café doors.
box([-365.99, -365.85], [36.24, 36.4], floor, 14.6 - floor, "calhounJamb");
box([-370.08, -369.61], [29.77, 30.24], floor, 0.87, "calhounJamb");
box([-370.13, -369.56], [29.72, 30.29], floor + 0.87, 0.1, "iron");
for (const w of [29.98, 35.62]) {
  box([-370.3, -370.13], span(w, 0.24), 5.1, 0.96, "iron");
  box([-370.13, -370.05], span(w, 0.14), 5.22, 0.72, "white");
}
for (const [u, w] of [[-337.5, 35.22], [-336.1, 54.1]] as const) {
  if (u === -337.5) for (const d of [-2.11, 2.11]) {
    box(span(u + d, 0.16), [36.12, 36.4], 4, 0.4, "iron");
    box(span(u + d, 0.34), [36, 36.35], 4.4, 0.34, "white");
  }
  box(span(u, 4.74), span(w, 2.6), 5.48, 0.24, "olinGlass");
  box(span(u, 4.8), span(w, 2.65), 5.72, 0.07, "limestone");
}

// Finished floors, including the landings between each sloping run and door.
function deck(u: Range, w: Range) {
  slabs.push({ u, w, y0: floor - 0.16, h: 0.16, foundation: true, facadeGrade: true, tone: "patio" });
}
deck([-410.3, -403.7], [36.4, 42.4]);
deck([-408, -405], [34.9, 36.4]);
deck([-410.3, -408], [29.2, 36.4]);
// The projecting south patio rounds back into the straight walk at either end.
const bow: Range[] = [[-412, 1], [-413.4, 2.4], [-414, 5], [-414, 16], [-413.45, 21.9], [-412, 23.5]];
for (let i = 1; i < bow.length; i++) {
  const [u, w] = bow[i - 1]!, [v, x] = bow[i]!;
  if (w === 5) continue;
  const turn = Math.atan2(u - v, x - w) * 180 / Math.PI;
  const length = Math.hypot(u - v, x - w);
  for (const [y0, h, depth, tone] of [[0, 2.44, 0.34, "terracotta"], [2.44, 0.09, 0.43, "limestone"]] as const) {
    slabs.push({ u: span((u + v) / 2, depth), w: span((w + x) / 2, length + 0.09), y0, h, turn, tone });
  }
}
box([-414.18, -413.84], [9, 16], 0, 2.44, "terracotta");
box([-414.22, -413.79], [9, 16], 2.44, 0.09, "limestone");
deck([-412, -408], [23.5, 29.2]);
deck([-411.6, -408], [-18.1, 1]);
deck([-408, -407.1], [-18.1, -15.3]);

deck([-360.8, -358.8], [21, 25]);
deck([-359.2, -335], [34, 36.4]);
deck([-338.6, -333.6], [52.8, 55.6]);
slabs.push({ u: [-321, -315.2], w: [34, 36.4], y0: 1.28, h: 0.16, foundation: true, facadeGrade: true, tone: "patio" });
for (const run of [[-359.2, -348.6], [-345.4, -335]] satisfies Range[]) {
  for (const y of [floor + 0.52, floor + 1.04]) box(run, [34, 34.08], y, 0.07, "iron");
  for (const u of bays(...run, 7)) box(span(u, 0.07), [34, 34.08], floor, 1.04, "iron");
}

// Capped seat walls leave the stair and both ramp landings open.
for (const [u, w] of [
  [[-367.3, -361], [19, 19.4]], [[-361.2, -360.8], [25, 26.6]], [[-360.8, -359.2], [30.4, 30.78]],
  [[-359.58, -359.2], [30.78, 34]],
] satisfies [Range, Range][]) {
  box(u, w, 0, 2.44, "terracotta");
  box(u, w, 2.44, 0.09, "limestone");
}
const tables = [
  // Grassl E17 shows a straight row beside the south glazing. Leave the stair axis clear.
  ...[3.5, 10.55, 14.25, 17.95, 21.65].map(w => ({ u: -411.05, w, shade: "teal" as const })),
  // The café tables wrap around the outer corner. Keep the cross aisle behind the row.
  ...[21.45, 24.85, 28.25, 31.65].map(w => ({ u: -365.32, w, shade: "umbrellaGreen" as const })),
  { u: -360.98, w: 32.08, shade: "umbrellaGreen" as const },
];
const pavement = (u: Range, w: Range, tone: "patio" | "terraceBrick" | "cobble2" = "patio"): Pavement => ({
  points: [[u[0], w[0]], [u[0], w[1]], [u[1], w[1]], [u[1], w[0]]], tone,
});
const rocks: Boulder[] = Array.from({ length: 144 }, (_, i) => ({
  u: -403.25 + (i % 72) * 0.28, w: 52.99 + Math.floor(i / 72) * 0.31 + Math.sin(i) * 0.07,
  size: [0.32 + 0.06 * Math.cos(i), 0.19, 0.29], turn: i * 71, kind: i % 13 ? "slab" : "sandstone", seed: i + 1,
}));

export const FEATHERINGILL: Massing = {
  grid: 5.9, baseH: 0, closedEaves: true, volumes: volumes.map(v => ({ ...v, bands: [] })), featureWindows: windows, slabs, hoods, doors,
  // The east rail mounts to brick. The west rail stands on the stone coping.
  beams: [
    { from: [-365.75, -15.5, 3], to: [-362.55, -15.5, 1.22], width: 0.05, depth: 0.05, tone: "iron" },
    { from: [-365.75, -19.76, 3], to: [-362.55, -19.76, 1.22], width: 0.05, depth: 0.05, tone: "iron" },
  ],
  patioTables: tables.map(p => ({ ...p, y: floor, tone: "iron" })),
  boulders: rocks,
  tufts: bays(1, 23.5, 35).filter(w => w < 4.7 || w > 9.2).map((w, i) => ({
    u: -414.7 + Math.sin(i) * 0.25, w, h: 0.56 + Math.sin(i * 5) * 0.18, r: 0.32, seed: 72 + i,
  })),
  ramps: [
    { u: [-360.8, -358.8], w: [4, 21], y: [0.78, floor], axis: "w", rails: true, foundation: true, tone: "patio" },
    { u: [-335, -321], w: [34, 36.4], y: [floor, 1.43], rails: true, foundation: true, tone: "patio" },
    { u: [-338.3, -333.9], w: [55.6, 57.8], y: [floor, 1.79], axis: "w", foundation: true, tone: "patio" },
  ],
  stairs: [
    { u: -394, w: -40.6, width: 2.75, y0: 0.64, rise: floor - 0.64, light: true, bare: true, rails: true },
    { u: -360.8, w: 28.5, width: 3.4, y0: 1.49, rise: floor - 1.49, light: true, rails: true },
    { u: -367.3, w: -17.4, width: 4.3, y0: 0.05, rise: 2, risers: 12, landing: 1.55, tread: 0.3,
      light: true, brickCheeks: true, slopedCheeks: true, cheekHeight: 0.22, cheekWidth: 0.42 },
    { u: -347, w: 34, axis: "w", flip: true, width: 3, y0: 1.34, rise: floor - 1.34, light: true, rails: true },
    { u: -317.6, w: 34, axis: "w", flip: true, width: 3, y0: 1.1, rise: 0.34, light: true, rails: true },
    { u: -414, w: 6.95, flip: true, width: 3.2, y0: 1.64, rise: floor - 1.64, light: true, rails: true },
    { u: -427.3, w: -29.85, flip: true, width: 3, y0: 1.53, rise: floor - 1.53, light: true, rails: true },
  ],
  pavements: [
    { points: [...bow, [-408, 23.5], [-408, 1]], y: floor, foundation: true, tone: "plaza", finish: "checkerBands" },
    { points: [[-367.3, 19], [-367.3, 29.2], [-370.3, 29.2], [-370.3, 36.4],
      [-359.2, 36.4], [-359.2, 30.4], [-360.8, 30.4], [-360.8, 19]],
      y: floor, foundation: true, tone: "patio", finish: "jointed" },
    pavement([-413.6, -411], [29.2, 42.4], "terraceBrick"),
    pavement([-412.2, -407.3], [42.4, 60.6], "terraceBrick"),
    pavement([-407.3, -403.7], [42.4, 52.8]),
    pavement([-411, -410.3], [29.2, 42.4]),
    pavement([-431.7, -428.9], [-44.7, -28.35]),
    pavement([-424, -369.8], [-43.8, -39.1]),
    pavement([-369.8, -363.2], [-39.1, -20.3]),
    pavement([-363.2, -359.8], [-21, -15.6]),
    pavement([-360.8, -355.6], [1.6, 4]),
    pavement([-359.7, -356.9], [26.8, 31.9]),
    pavement([-323, -315.2], [31.4, 34]),
    pavement([-403.7, -382.5], [52.8, 53.54], "cobble2"),
  ],
};
