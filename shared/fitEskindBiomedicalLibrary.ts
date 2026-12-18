import type { Massing, Volume } from "./buildingSpecs";
import { veeSign } from "./veeMark";

// Grid from the long south wall. The LiDAR surface separates a 9.5 m terrace,
// bowed 16 m reading room, 18 m spine and the high southern plant screen.
const block = (u: Volume["u"], w: Volume["w"], eave: number, y0?: number,
  solidWall: Volume["solidWall"] = "mcnCream"): Volume => ({
  u, w, eave, y0, solidWall, roof: "flat", roofColor: "membrane",
});

// Sample the shallow sweep at curtain wall joints, keeping the roof edge on the glass.
export const readingRoom = Array.from({ length: 26 }, (_, i): [number, number] => {
  const w = 59.2 + i * 2;
  return [-537.84 - 0.00265 * (w - 104) ** 2, w];
});
export const eskindDoor = { u: -549.1, w: 126.8, axis: "w", y: 0.2, width: 2.25, height: 2.68 } as const;
export const ESKIND: Massing = {
  grid: 6.4, eskind: true, baseH: 0,
  volumes: [
    // Dark inset core behind the transparent wall. The galleries and the
    // steel-and-glass canopy are built separately in eskindExterior.ts.
    block([-564.3, -547.7], [63, 121], 15.8, undefined, "libraryDarkGlass"),
    block([-567.7, -564.3], [61.3, 123], 17.96),
    block([-567.7, -562.45], [123, 130.2], 18.03),
    block([-564.3, -547.7], [121, 123], 18.03, 15.8),
    block([-564.3, -547.7], [63, 121], 18.03, 15.8),
    block([-553.1, -547.7], [59.15, 63], 18.02),
    block([-567.7, -554.5], [65.8, 111], 23.1, 18.03),
    block([-544.1, -538.85], [106.4, 110], 19.1),
    { ...block([-547.7, -537.84], [59.2, 109.2], 16.04, 15.75, "towerConcrete"),
      outline: [[-547.7, 59.2], ...readingRoom, [-547.7, 109.2]] },
    block([-547.7, -543.6], [110, 129.2], 16.02, 15.77),
    // The open gallery at the eastern end has a deep reveal and a free pier.
    block([-562.45, -546.45], [123, 127.3], 18.04, 15.76),
    block([-562.45, -546.45], [127.3, 130.2], 18.04, 16.46),
    block([-547.18, -546.45], [129.3, 130.2], 16.46),
    block([-562.45, -547.18], [126.7, 130.2], 5.89, 4.27, "libraryAggregate"),
    block([-562.45, -547.18], [126.7, 130.2], 8.64, 7.06),
  ],
  doors: [{ ...eskindDoor, glazed: true, visual: false }],
  signs: [
    { axis: "w", u: -554.82, w: 130.22, y0: 4.31, width: 15.14, height: 1.54, bg: "#564947", fg: "#c1a994",
      text: "A N N E T T E   A N D   I R W I N", subtitle: "E S K I N D   B I O M E D I C A L   L I B R A R Y" },
    { axis: "w", u: -547.25, w: 126.88, y0: 1.16, width: 0.95, height: 1.64, bg: "transparent", fg: "#fff",
      text: "ANNETTE AND IRWIN\nESKIND FAMILY\nBIOMEDICAL LIBRARY\nAND LEARNING CENTER\n\nSCHOOL OF\nMEDICINE\n\nMain Entrance" },
    { axis: "w", u: -547.25, w: 126.89, y0: 0.23, width: 0.76, height: 0.36,
      text: "1994", bg: "transparent", fg: "#e0cec2" },
    ...[-0.56, 0.56].map(offset => ({ axis: "w" as const, u: eskindDoor.u + offset, w: 126.87, y0: 1.59,
      width: 0.15, height: 0.043, text: "CAUTION", bg: "#161817", fg: "#ffe432" })),
    { u: -548.335, w: 129.4, y0: 0.78, width: 0.39, height: 0.19,
      flip: true, text: "LIBRARY\nBOOK RETURN", bg: "transparent", fg: "#141312" },
    { u: -547.85, w: 129.721, y0: 0.99, width: 0.44, height: 0.18,
      axis: "w", text: "LIBRARY\nBOOK RETURN", bg: "transparent", fg: "#141312" },
    { axis: "w", u: -538.7, w: 119.29, y0: 1.25, width: 1.56, height: 0.65, bg: "#ede4d6", fg: "#342820",
      text: "Annette and Irwin Eskind Family\nBiomedical Library\nand Learning Center\n2209 Garland Avenue" },
    veeSign({ axis: "w", u: -538.7, w: 119.28, y0: 1.99, height: 0.17 }),
  ],
  pavements: [
    { points: [[-569.65, 61.3], [-567.7, 61.3], [-567.7, 126.7], [-544.1, 126.7], [-544.1, 110],
      [-540.64, 110], [-540.64, 133.75], [-569.65, 133.75]], tone: "patio" },
    // Widen Garland's walk on the grass side only. Keep the OSM road and
    // accessible curb cuts fixed, tapering back at the end of the arcade.
    { points: [[-532.8, 68.6], [-530.75, 76.2], [-529.06, 83.4], [-527.9, 92.3],
      [-527.9, 108.9], [-530.2, 108.9], [-530.4, 92.3], [-531.25, 83.4],
      [-532.3, 76.2], [-533.06, 68.6]], tone: "paving" },
  ],
  slabs: [
    { u: [-541.27, -540.64], w: [110, 133.75], h: 0.56, tone: "slate", sit: { face: "-u" } },
    { u: [-540.08, -537.34], w: [118.44, 119.23], h: 1.02, tone: "limestone" },
  ],
  patioTables: [
    ...[-560.6, -557.4, -554.2].map(u => ({ u, w: 128.57, y: 0.16, tone: "slate" as const, cafe: true as const })),
    ...[112.55, 116.3, 120.05].map(w => ({ u: -542.73, w, y: 0.19, tone: "towerConcrete" as const, cafe: true as const })),
  ],
};
