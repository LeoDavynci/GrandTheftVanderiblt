import type { Massing } from "./buildingSpecs";
import { BRICK, IRON, ROOF, sash, sill, westSideRowHouse, withParts } from "./westSideRowKit";

// Margaret Cuninggim Women's Center, way/544662570, one of the West Side Row cottages (shared/westSideRowKit.ts). Grid 60.2 from
// the OSM footprint: the original house plus the later brick addition on the SE joined by a glass link. References:
// data/reference/cuninggim-center (Street View NE and NW Mar 2026, SW Jun 2019, a library photo from before the addition). Base
// 1.78 m world; the front landing area is 0.5 to 0.9 m over the base. Estimates: floor 1.2 m, addition eave 6.0 m over the floor
// (about level with the house eave in sv-northeast) with a low hip, glass link 0.7 m wide, entry steps 3 m wide with three risers
// from the paved landing, the low rough stone walls 0.75 m high. The patio toward K.C. Potter is drawn in fitKCPotterCenter.ts.
const FRONT = -209.45, REAR = -221.1, NW = 20.4, SE = 31.9, FLOOR = 1.2, C = (NW + SE) / 2;
const LINK_TOP = FLOOR + 5.6;

// House SE wall sashes in front of the link recess (blankSides drops the stair side's windows there).
const sideSashes = [sash(FRONT - 1.0, SE, "w", false, FLOOR + 0.5, 2.6, 1.0), sash(FRONT - 1.0, SE, "w", false, FLOOR + 3.6, 2.1, 1.0)];

export const MARGARET_CUNINGGIM_WOMENS_CENTER: Massing = withParts(
  westSideRowHouse({ grid: 60.2, u: [REAR, FRONT], w: [NW, SE], floor: FLOOR, doors: "cream", stairs: { nw: 0.05 }, blankSides: ["se"], basement: true }),
  {
    volumes: [
      { u: [-218.4, -211.4], w: [32.6, 39.1], eave: FLOOR + 6.0, roof: "hip", ridge: 1.8, ridgeAlong: "u", roofColor: ROOF, plainRoof: true,
        facade: BRICK, blankFacade: BRICK, floors: 2, bands: [] },
      { u: [-213.2, -211.6], w: [31.9, 32.6], eave: LINK_TOP, roof: "flat", solidWall: "stadiumGlass", roofColor: "stadiumCharcoal" },
    ],
    // Addition sashes: tall windows on its rear face (sv-southwest) and, estimated, on its SE face.
    featureWindows: [
      ...sideSashes,
      ...[34.4, 37.3].map((w) => ({ u: -218.4, w, axis: "u" as const, flip: true })),
      ...[-216.6, -213.2].map((u) => ({ u, w: 39.1, axis: "w" as const })),
    ].flatMap((face) => "height" in face ? [face] : [FLOOR + 0.5, FLOOR + 3.7].map((y) => ({
      ...face, y, height: 2.1, width: 1.1, arch: 0.18, columns: 2, depth: 0.06, trimTone: "bensonTrim" as const, glassTone: "garlandPane" as const,
    }))),
    slabs: [
      ...sideSashes.map(sill),
      // Dark frame of the glass link: corner posts, a centre mullion and a 0.35 m spandrel at the upper floor line.
      { u: [-211.65, -211.55], w: [31.9, 32.0], y0: 0, h: LINK_TOP, tone: "stadiumCharcoal" },
      { u: [-211.65, -211.55], w: [32.5, 32.6], y0: 0, h: LINK_TOP, tone: "stadiumCharcoal" },
      { u: [-211.65, -211.55], w: [32.2, 32.3], y0: 0, h: LINK_TOP, tone: "stadiumCharcoal" },
      { u: [-211.65, -211.55], w: [31.9, 32.6], y0: FLOOR + 3.3, h: 0.35, tone: "stadiumCharcoal" },
      // Low rough stone walls NW of the entry steps (sv-northeast).
      { u: [-207.6, -207.1], w: [19.2, 24.4], h: 0.75, ashlar: true, tone: "recUnit" },
      { u: [-205.6, -205.1], w: [17.0, 23.2], h: 0.8, ashlar: true, tone: "recUnit" },
      // Women's Center banner on the front wall between the SE ground sash and the corner: white with a gold band (no purple slab tone yet).
      { u: [FRONT, FRONT + 0.03], w: [C + 3.8, C + 4.9], y0: FLOOR + 1.2, h: 1.6, tone: "white" },
      { u: [FRONT + 0.03, FRONT + 0.04], w: [C + 3.8, C + 4.9], y0: FLOOR + 1.35, h: 0.18, tone: "recYellow" },
    ],
    // Exposed aggregate landing and walk from the front wall out to the outer stone wall (sv-northeast).
    pavements: [{ points: [[FRONT, 19.0], [-205.1, 19.0], [-205.1, 30.0], [FRONT, 30.0]], tone: "patio" }],
    // Iron fence along the rear (sv-southwest).
    fences: [{ points: [[REAR - 2.0, 19.6], [REAR - 2.0, 31.6]], height: 1.1, pitch: 0.14, tone: IRON }],
    stairs: [{ u: FRONT - 1.0, w: C, width: 3.0, minW: 3.0, y0: 0.55, rise: FLOOR - 0.55, risers: 3, light: true, rails: true, bare: true }],
  },
);
