// The 1920s collegiate gothic core: the tall brick block with its metal penthouse, the quadrangle round the inner court with
// square corner towers and the chimney, and the north wings. Roof heights are lidar; the tower caps, penthouses and court
// plant are estimates from the Google Earth frames.
import { box, brick, duct, onFace, plain, unit, type Part } from "./medicalCenterNorthKit";
import type { Slab } from "./buildingSpecs";

/** Stone corner caps that read as the towers' pinnacles. */
const caps = (u: [number, number], w: [number, number], top: number): Slab[] => u.flatMap((cu, i) => w.map((cw, j) => {
  const a = cu + (i === 0 ? 0.45 : -0.45), b = cw + (j === 0 ? 0.45 : -0.45);
  return box([a - 0.45, a + 0.45], [b - 0.45, b + 0.45], top, 1.1, "stone");
}));

const tower = (u: [number, number], w: [number, number], eave: number) =>
  brick(u, w, eave, 9, { bayWidth: 3, bands: [23.2, eave - 3.8, eave - 0.45] });

const T_NW = { u: [-461.2, -452] as [number, number], w: [186.8, 197.4] as [number, number] };
const T_NE = { u: [-461.2, -452] as [number, number], w: [238.8, 249.2] as [number, number] };
const T_SE = { u: [-493, -483.6] as [number, number], w: [238.6, 248.8] as [number, number] };

// Chimney in the court (lidar about 32), with duct runs fanning out from it at roof level.
const CH_U = -470, CH_W = 218.3;
const chimney: Slab[] = [
  ...[0, 45].map((turn) => box([CH_U - 2.1, CH_U + 2.1], [CH_W - 2.1, CH_W + 2.1], 0, 17 + turn / 4500, "brick", turn)),
  // The shaft above the roofs is pale concrete (Google Earth).
  ...[0, 45].map((turn) => box([CH_U - 2.05, CH_U + 2.05], [CH_W - 2.05, CH_W + 2.05], 17, 14 + turn / 4500, "towerConcrete", turn)),
  ...[0, 45].map((turn) => box([CH_U - 2.4, CH_U + 2.4], [CH_W - 2.4, CH_W + 2.4], 30.4, 0.6 + turn / 4500, "stone", turn)),
  ...[0, 45].map((turn) => box([CH_U - 1.7, CH_U + 1.7], [CH_W - 1.7, CH_W + 1.7], 31, 1.2 + turn / 4500, "recSlot", turn)),
  ...[0, 90, 135, 180, 270, 315].map((deg) => {
    const a = deg * Math.PI / 180, u = CH_U + 5.6 * Math.cos(a), w = CH_W + 5.6 * Math.sin(a);
    return box([u - 3.6, u + 3.6], [w - 0.7, w + 0.7], 13.2 + deg / 9000, 1.2, "ingramMetal", deg);
  }),
];

// Dark corrugated penthouse with a brown roof on the tall block.
const PENT_U: [number, number] = [-482.7, -454.7], PENT_W: [number, number] = [146.6, 155.9];
const ribs = Array.from({ length: 18 }, (_, i) => PENT_U[0] + 0.8 + i * 1.55).flatMap((u) =>
  [onFace("e", PENT_W[1], [u - 0.09, u + 0.09], 38, 4, 0.1, "recSlot"), onFace("w", PENT_W[0], [u - 0.09, u + 0.09], 38, 4, 0.1, "recSlot")]);

export const CORE_WINGS: Part = {
  volumes: [
    // Tall block: end pieces step down from the main roof (lidar 38 and 34.5).
    brick([-496, -446], [144.3, 156.6], 38, 10, { bands: [15.2, 30.3, 34.1, 37.55] }),
    brick([-446, -439.5], [141.8, 156], 34.5, 9, { bands: [15.3, 30.3, 34.05] }),
    brick([-501.6, -496], [142.4, 156], 34.5, 9, { bands: [15.3, 30.3, 34.05] }),
    // West face on the OSM outline, which steps back at u -449.5 to clear the Zerfoss courtyard deck.
    plain([-449.5, -445.5], [140.1, 144.3], 18),
    plain([-455.4, -449.5], [142.5, 144.3], 18),
    plain([-450.4, -445], [150.5, 156.4], 42, { y0: 34.5 }),
    // Low roofs between the tall block and the quadrangle.
    brick([-487, -460.5], [156.6, 182], 15.5, 4, { roofColor: "membrane" }),
    brick([-460.5, -452], [156.6, 187], 17, 4),
    // Quadrangle: north, south, west and east ranges.
    brick([-452, -443.7], [156.6, 249], 23.2, 6, { bands: [19.2, 22.75] }),
    plain([-443.7, -443.2], [156.6, 249], 23.2, { bands: [19.2, 22.75] }), // plain skin: the quad face carries fitted windows
    brick([-460.5, -452], [197, 239], 27, 7, { bands: [23.2, 26.55], roofColor: "gravel" }),
    brick([-487, -452], [182, 203.2], 24, 6, { bands: [19.2, 23.55] }),
    brick([-470, -455], [190.5, 197], 27, 1, { y0: 24, roofColor: "gravel" }),
    brick([-487, -460.5], [233.4, 249], 23.5, 6, { bands: [19.2, 23.05] }),
    brick([-501.6, -487], [156, 222], 23.3, 6, { bands: [19.2, 22.85] }),
    brick([-501.6, -487], [222, 249], 23.3, 6, { bands: [19.2, 22.85], roofColor: "gravel" }),
    // Corner towers.
    tower(T_NW.u, T_NW.w, 32.8),
    tower(T_NE.u, T_NE.w, 32.8),
    tower(T_SE.u, T_SE.w, 31.5),
    brick([-492.5, -484], [187, 200], 27, 7, { bayWidth: 3, roofColor: "gravel" }),
    // Single storey roofs round the inner court.
    plain([-487, -479.5], [203.2, 233.4], 11.5),
    plain([-479.5, -460.5], [203.2, 209.5], 11.5),
    plain([-479.5, -460.5], [227, 233.4], 11.5),
    // North wings beside Chapman Quad.
    brick([-439.5, -419.5], [143.3, 161], 23.5, 6),
    brick([-440, -404.5], [161, 176.8], 27, 7, { roofColor: "gravel" }),
    plain([-428, -418], [163, 172.5], 30, { y0: 27 }),
    brick([-440, -399.8], [176.8, 187.2], 20.3, 5),
    plain([-428, -408], [184, 196], 25, { y0: 19.8 }),
    brick([-404.5, -384.7], [166.5, 193.6], 20, 5),
  ],
  slabs: [
    ...caps(T_NW.u, T_NW.w, 32.8), ...caps(T_NE.u, T_NE.w, 32.8), ...caps(T_SE.u, T_SE.w, 31.5),
    ...chimney,
    box(PENT_U, PENT_W, 38, 4, "bensonSlate"),
    box([PENT_U[0] - 0.2, PENT_U[1] + 0.2], [PENT_W[0] - 0.2, PENT_W[1] + 0.2], 42, 0.25, "ribConcrete"),
    ...ribs,
    // Roof stair from the low south end up to the main roof, against its south face (Google Earth close view).
    ...Array.from({ length: 8 }, (_, i) => box([-497.4, -496], [149.2 + i * 0.75, 149.95 + i * 0.75], 34.5, 0.44 * (i + 1), "recSlot")),
    // Brown roof with an L shaped duct south of the penthouse, and the boarded opening and door in its south face.
    box([-495.5, -483.2], [145, 155.8], 38, 0.06, "recBrown"),
    duct([-492.5, -485.5], [152.4, 153.2], 38), duct([-486.3, -485.5], [147, 152.4], 38),
    onFace("s", PENT_U[0], [151.6, 153.8], 39.2, 2.2, 0.08, "white"),
    onFace("s", PENT_U[0], [148.2, 149.4], 38.05, 2.2, 0.08, "blairBuff"),
    ...unit(-468, 151, 4, 4, 42.2, 0.9),
    ...unit(-471, 163, 5, 6, 15.5), ...unit(-481, 172, 3, 3, 15.5), duct([-478, -463], [176, 177], 15.5),
    ...unit(-447.5, 170, 3, 6, 23.2), duct([-449, -448], [201, 232], 23.2), ...unit(-446.5, 240, 2.6, 4, 23.2),
    ...unit(-456.5, 210, 3, 6, 27), ...unit(-456, 228, 2.4, 3, 27, 1),
    ...unit(-477, 189, 4, 3, 24), ...unit(-477, 243, 6, 3.5, 23.5), ...unit(-468, 238, 2.5, 3, 23.5),
    ...unit(-494, 166, 3, 6, 23.3), ...unit(-496, 208, 3, 5, 23.3), ...unit(-492, 228, 2.6, 4, 23.3), duct([-498, -497], [160, 236], 23.3),
    ...unit(-483, 214, 3, 5, 11.5), ...unit(-464, 206, 3, 3, 11.5), duct([-484.5, -483.5], [206, 230], 11.5),
    ...unit(-412, 168, 4, 5, 27), ...unit(-434, 168, 3, 4, 27),
    ...unit(-430, 151, 5, 7, 23.5), ...unit(-424, 145.5, 2, 2, 23.5, 2.2),
    ...unit(-433, 182, 3, 4, 20.3), ...unit(-408, 181, 4, 4, 20.3), duct([-436, -405], [186, 186.8], 20.3),
    ...unit(-392, 174, 5, 8, 20), ...unit(-396, 188, 3, 4, 20), ...unit(-388, 186, 2, 2, 20, 2),
  ],
};
