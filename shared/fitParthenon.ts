import type { Override } from "./buildingSpecs";
import { exterior, site } from "./siteFit";

// Grid 56.3: +u runs ENE (56.3 deg, long axis toward oval lawn), +w runs SSE (short axis toward Great Lawn).
const p = site(56.3, -700.01, -666.68);

const columns = () => {
  const slabs: NonNullable<NonNullable<Override["massing"]>["slabs"]> = [];
  const uEnd = 33.4, wEnd = 14.4, y0 = 1.8;
  const addCol = (u: number, w: number, r = 0.78) => {
    slabs.push(
      { ...p.bounds(u - r, u + r, w - r, w + r), y0, h: 9.5, tone: "parthenonStone" },
      { ...p.bounds(u - r * 1.12, u + r * 1.12, w - r * 1.12, w + r * 1.12), y0: y0 + 9.5, h: 0.25, tone: "parthenonStone" },
      { ...p.bounds(u - r * 1.28, u + r * 1.28, w - r * 1.28, w + r * 1.28), y0: y0 + 9.75, h: 0.35, tone: "parthenonStone" },
    );
  };
  for (let i = 0; i < 8; i++) {
    const w = -wEnd + (2 * wEnd * i) / 7;
    addCol(-uEnd, w);
    addCol(uEnd, w);
  }
  for (let i = 1; i < 16; i++) {
    const u = -uEnd + (2 * uEnd * i) / 16;
    addCol(u, -wEnd);
    addCol(u, wEnd);
  }
  // Inner pronaos and opisthodomos columns
  for (let i = 0; i < 6; i++) {
    const w = -9.5 + (19 * i) / 5;
    addCol(-27.5, w, 0.68);
    addCol(27.5, w, 0.68);
  }
  return slabs;
};

const entablatureAndAcroteria = () => {
  const slabs: NonNullable<NonNullable<Override["massing"]>["slabs"]> = [];
  // Projecting cornice on all 4 sides
  slabs.push({ ...p.bounds(-35.1, 35.1, -16.1, 16.1), y0: 13.85, h: 0.45, tone: "parthenonStone" });
  // Triglyph frieze rhythm along north/south and east/west faces
  for (let u = -33.5; u <= 33.5; u += 2.2) {
    slabs.push(
      { ...p.bounds(u - 0.35, u + 0.35, -15.75, -15.45), y0: 12.2, h: 1.0, tone: "parthenonDeep" },
      { ...p.bounds(u - 0.35, u + 0.35, 15.45, 15.75), y0: 12.2, h: 1.0, tone: "parthenonDeep" },
    );
  }
  for (let w = -14.5; w <= 14.5; w += 2.2) {
    slabs.push(
      { ...p.bounds(-34.75, -34.45, w - 0.35, w + 0.35), y0: 12.2, h: 1.0, tone: "parthenonDeep" },
      { ...p.bounds(34.45, 34.75, w - 0.35, w + 0.35), y0: 12.2, h: 1.0, tone: "parthenonDeep" },
    );
  }
  // Roof ridge and corner acroteria on both pediments
  for (const u of [-34.2, 34.2]) {
    slabs.push({ ...p.bounds(u - 0.5, u + 0.5, -0.8, 0.8), y0: 18.3, h: 1.5, tone: "parthenonStone" });
    for (const w of [-15.1, 15.1]) {
      slabs.push({ ...p.bounds(u - 0.5, u + 0.5, w - 0.5, w + 0.5), y0: 14.3, h: 1.0, tone: "parthenonStone" });
    }
  }
  return slabs;
};

export const PARTHENON_FIT: Override = exterior("parthenon", "F1", "limestone", 1, {
  grid: 56.3,
  volumes: [
    p.flat(-24, 24, -10.5, 10.5, 12.0, { y0: 1.8, solidWall: "parthenonDeep" }),
    p.flat(-34.5, 34.5, -15.5, 15.5, 14.3, {
      y0: 11.9,
      solidWall: "parthenonStone",
      roof: "gable",
      ridge: 4.2,
      ridgeAlong: "u",
      roofColor: "parthenonRoof",
      gableTone: "parthenonDeep",
      rakeTone: "parthenonStone",
      ridgeColor: "parthenonStone",
      fineSeams: true,
    }),
  ],
  doors: [
    { u: -659.2, w: -666.68, axis: "u", flip: false, width: 3.4, height: 2.8, y: 0, glazed: true, storefront: true },
    { u: -676.0, w: -666.68, axis: "u", flip: false, width: 3.6, height: 6.0, y: 1.8, glazed: false },
  ],
  pavements: [
    // Terrain-draped east plaza forecourt and west approach apron
    { points: [p.point([47.5, -13.5]), p.point([66.0, -11.5]), p.point([66.0, 11.5]), p.point([47.5, 13.5])], tone: "patio" },
    { points: [p.point([-48.0, -12.0]), p.point([-40.5, -14.0]), p.point([-40.5, 14.0]), p.point([-48.0, 12.0])], tone: "patio" },
  ],
  slabs: [
    // 3-stepped stylobate (skirted 0.8 m into terrain slope)
    { ...p.bounds(-40.5, 41.0, -17.2, 17.2), y0: -0.8, h: 1.4, tone: "parthenonStone" },
    { ...p.bounds(-38.0, 38.5, -16.5, 16.5), y0: 0.6, h: 0.6, tone: "parthenonStone" },
    { ...p.bounds(-35.8, 36.2, -15.8, 15.8), y0: 1.2, h: 0.6, tone: "parthenonStone" },
    // Stepped cheek walls flanking the twin east stairways
    { ...p.bounds(41.0, 48.0, -15.0, -13.5), y0: -0.6, h: 2.5, tone: "parthenonStone" },
    { ...p.bounds(41.0, 48.0, -4.2, -3.2), y0: -0.6, h: 2.5, tone: "parthenonStone" },
    { ...p.bounds(41.0, 48.0, 3.2, 4.2), y0: -0.6, h: 2.5, tone: "parthenonStone" },
    { ...p.bounds(41.0, 48.0, 13.5, 15.0), y0: -0.6, h: 2.5, tone: "parthenonStone" },
    // East plaza perimeter stone benches
    { ...p.bounds(52.0, 56.0, -12.6, -11.8), y0: 0.03, h: 0.5, tone: "parthenonStone" },
    { ...p.bounds(58.0, 62.0, -12.2, -11.4), y0: 0.03, h: 0.5, tone: "parthenonStone" },
    { ...p.bounds(52.0, 56.0, 11.8, 12.6), y0: 0.03, h: 0.5, tone: "parthenonStone" },
    { ...p.bounds(58.0, 62.0, 11.4, 12.2), y0: 0.03, h: 0.5, tone: "parthenonStone" },
    ...columns(),
    ...entablatureAndAcroteria(),
  ],
  stairs: [
    // Twin flanking east stairways around the ground-level museum entrance
    { u: p.point([41.0, -8.85])[0], w: p.point([41.0, -8.85])[1], width: 9.3, y0: 0, rise: 1.8, risers: 11, tread: 0.55, axis: "u", flip: false, tone: "parthenonStone", rails: true },
    { u: p.point([41.0, 8.85])[0], w: p.point([41.0, 8.85])[1], width: 9.3, y0: 0, rise: 1.8, risers: 11, tread: 0.55, axis: "u", flip: false, tone: "parthenonStone", rails: true },
  ],
  walks: [
    { points: [p.point([-48.0, 0]), p.point([-58.0, 0])], width: 4.5, tone: "sidewalk" },
    { points: [p.point([66.0, 0]), p.point([76.0, 0])], width: 6.0, tone: "sidewalk" },
    { points: [p.point([-42.0, -19.0]), p.point([42.0, -19.0])], width: 3.0, tone: "sidewalk" },
    { points: [p.point([-42.0, 19.0]), p.point([42.0, 19.0])], width: 3.0, tone: "sidewalk" },
  ],
});
