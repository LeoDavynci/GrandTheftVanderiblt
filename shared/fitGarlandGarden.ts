import type { Boulder, Pavement, Slab, Tuft } from "./buildingSpecs";

// Garland Hall rock garden and east rain garden, in the Garland grid frame (grid 6.6, u north-ish, w east-ish, the red
// wing's east face at w 160, the Divinity School wall about w 165.7). Read from the Google Earth frames (earth2
// corner-ne, garden-n-h180, garden-se-top) and web IMG_0901; all sizes and positions are estimates by eye.
//
// East rain garden: a pale gravel strip at the wall foot, a mulch bed about 2.4 m wide behind a concrete curb, then the
// walk along the Divinity School. Near the south pavilion the bed steps down through four concrete check dams; north of
// them pale rounded stones lie scattered among rows of grasses.

const BED_W: [number, number] = [160.6, 163.5]; // mulch bed between the wall-foot gravel and the curb
const CURB_W: [number, number] = [163.5, 163.8];
const WALK_W: [number, number] = [163.8, 166];
const S = -196, N = -150; // south pavilion corner to the glazed north end

const stone = (u: number, w: number, size: [number, number, number], kind: Boulder["kind"], seed: number, turn = 0, y?: number): Boulder =>
  y === undefined ? { u, w, size, kind, seed, turn } : { u, w, size, kind, seed, turn, y };

export const GARLAND_GARDEN_PAVEMENTS: Pavement[] = [
  { points: [[S, 159.5], [N, 159.5], [N, BED_W[0]], [S, BED_W[0]]], tone: "patio" }, // wall-foot gravel strip, under the oversailing panels to the recessed glass
  { points: [[S, BED_W[0]], [N, BED_W[0]], [N, BED_W[1]], [S, BED_W[1]]], tone: "mulch" },
  { points: [[S, WALK_W[0]], [N, WALK_W[0]], [N, WALK_W[1]], [S, WALK_W[1]]], tone: "whiteBrick" }, // pale white brick pavers (user, from Street View)
  // Small pine-straw bed at the corner between the curtain wall apron and the curved walk, holding the pillar.
  { points: [[N, 160], [-146.2, 160], [-146.2, 162], [N, 162.6]], tone: "mulch" },
];

// Check dams: concrete weirs across the bed, the south ones tallest, with a dark wet face on the downhill side.
const DAMS: [number, number][] = [[-186, 0.75], [-182.5, 0.55], [-179, 0.4]]; // three cells (earth2 corner-ne)

// Long curbs follow the falling ground in short runs.
const runs = (w: [number, number], h: number, step = 2.3): Slab[] =>
  Array.from({ length: Math.ceil((N - S) / step) }, (_, i): Slab =>
    ({ u: [S + i * step, Math.min(N, S + (i + 1) * step)], w, h, tone: "patio" }));

const GARDEN_PARTS: Slab[] = [
  ...runs(CURB_W, 0.35), // curb between bed and walk
  ...runs([BED_W[0], BED_W[0] + 0.2], 0.25), // low edge on the gravel side
  ...DAMS.flatMap(([u, h]): Slab[] => [
    { u: [u - 0.2, u + 0.2], w: [BED_W[0], BED_W[1]], h, tone: "patio" },
    { u: [u - 0.26, u - 0.2], w: [BED_W[0] + 0.3, BED_W[1] - 0.3], h: h - 0.08, tone: "cobble" }, // dark wet drop on the downhill face
  ]),
  // Cut limestone seat blocks stepping up toward the wall near the north end (IMG_0901 far left), estimate.
  { u: [-157.6, -155], w: [161.9, 163.5], h: 0.42, tone: "limestone" },
  { u: [-157.6, -155], w: [161.1, 161.9], h: 0.84, tone: "limestone" },
  { u: [-157.6, -155], w: [160.6, 161.1], h: 1.2, tone: "limestone" },
  // Low pale plinth under the water-worn pillar.
  { u: [-148.9, -147.7], w: [160.7, 161.9], h: 0.22, tone: "towerConcrete" },
];
export const GARLAND_GARDEN_SLABS: Slab[] = GARDEN_PARTS.map((part): Slab => ({ ...part, onGround: true }));

export const GARLAND_GARDEN_BOULDERS: Boulder[] = [
  // North approach (IMG_0901): the pale granite boulder at the ramp corner, a dark rounded one and a few smaller stones.
  stone(-143.6, 158.4, [1.7, 1.15, 1.35], "granite", 11, 20),
  stone(-141.3, 157.1, [1.25, 0.85, 1.05], "dark", 12, -35),
  stone(-142.3, 159.6, [0.65, 0.45, 0.55], "granite", 13, 70),
  stone(-140.1, 155.9, [0.55, 0.35, 0.5], "dark", 14, 10),
  stone(-139.3, 154.6, [0.8, 0.5, 0.6], "limestone", 15, -60),
  stone(-144.2, 156.6, [0.5, 0.32, 0.45], "granite", 16, 45),
  // Tall pitted water-worn limestone pillar on its plinth under a young tree at the corner by the curved walk (IMG_0901,
  // left of the granite boulder), and a dark boulder beside it.
  stone(-148.3, 161.3, [0.55, 2.0, 0.5], "karst", 21, 15, 0.22),
  stone(-149.6, 162.3, [1.0, 0.72, 0.85], "dark", 22, 50),
  stone(-154.3, 162.5, [0.5, 0.35, 0.45], "limestone", 23, -20),
  // East rain garden, north of the dams: pale rounded stones scattered along the bed.
  ...([
    [-174.6, 161.8, 1.8, 0.35, 1.1, "slab"], [-172.2, 162.4, 0.7, 0.45, 0.6, "limestone"], [-170.1, 161.2, 0.9, 0.55, 0.75, "limestone"],
    [-167.4, 162.5, 0.5, 0.32, 0.45, "limestone"], [-165.8, 161.6, 1.0, 0.6, 0.8, "sandstone"], [-163.1, 162.3, 0.6, 0.4, 0.5, "limestone"],
    [-161.2, 161.3, 0.75, 0.42, 0.65, "limestone"], [-159.4, 162.5, 0.45, 0.3, 0.4, "sandstone"], [-160.1, 162.0, 0.4, 0.25, 0.35, "limestone"],
    [-168.6, 161.0, 0.4, 0.25, 0.35, "limestone"], [-176.0, 162.6, 0.55, 0.3, 0.45, "limestone"], [-158.6, 161.1, 0.6, 0.38, 0.5, "limestone"],
  ] as const).map(([u, w, a, h, d, kind], i) => stone(u, w, [a, h, d], kind, 31 + i, (i * 47) % 180 - 90)),
  // River cobbles in each check-dam cell and a flat splash stone below each weir.
  ...DAMS.flatMap(([u], j): Boulder[] => [
    stone(u + 0.85, 161.8, [0.9, 0.16, 0.6], "slab", 51 + j, 8 * j),
    stone(u + 1.9, 161.2, [0.4, 0.26, 0.35], "granite", 61 + j, 30 * j),
    stone(u + 2.4, 162.4, [0.35, 0.22, 0.3], "dark", 71 + j, -25 * j),
  ]),
];

// Grasses (earth2 corner-ne shows low clumps in loose rows): two staggered rows along the bed north of the dams, every
// fourth clump straw coloured; short sedges in each dam cell; grasses and ferns among the north boulders.
const jitter = (i: number, k: number): number => ((i * 7919 + k * 104729) % 1000) / 1000 - 0.5;
export const GARLAND_GARDEN_TUFTS: Tuft[] = [
  ...Array.from({ length: 34 }, (_, i): Tuft => ({
    u: -176.2 + i * 0.68 + jitter(i, 1) * 0.3, w: (i % 2 ? 162.45 : 161.35) + jitter(i, 2) * 0.35,
    h: 0.55 + jitter(i, 3) * 0.25, r: 0.45, seed: 101 + i, dry: i % 4 === 3,
  })),
  ...DAMS.flatMap(([u], j): Tuft[] => [0.9, 1.6, 2.6].map((d, k): Tuft => ({
    u: u + d + 0.2, w: 160.95 + k * 0.75, h: 0.35, r: 0.3, seed: 201 + j * 3 + k,
  }))),
  ...([[-142.6, 157.3], [-140.8, 158.6], [-139.6, 157.4], [-143.4, 155.6], [-141.6, 155.2], [-138.6, 156.4], [-144, 159.4]] as const)
    .map(([u, w], i): Tuft => ({ u, w, h: 0.5 + (i % 3) * 0.12, r: 0.5, seed: 301 + i, dry: i % 3 === 2 })),
];
