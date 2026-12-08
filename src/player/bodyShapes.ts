// Pure low-poly body geometry and the list of pieces a look wears. Each piece hangs off one joint of the avatar rig and is
// painted one color slot, so the player can merge its pieces per joint and the crowd can thin-instance each piece shape once.
import { BAG_COLORS, BAGS, BOTTOM_COLORS, BOTTOMS, BUILDS, CLOTH_COLORS, GLASSES, HAIR_COLORS, HAIR_STYLES, HATS, HERITAGES, SHOE_COLORS, SHOES, SKIN_TONES, TOPS, type Look, type RGB } from "./character";

export interface Geo { positions: number[]; indices: number[] }
export type Bone = "torso" | "head" | "upperArm" | "forearm" | "thigh" | "shin" | "foot";
export type Slot = "skin" | "nose" | "lip" | "eye" | "brow" | "hair" | "top" | "bottom" | "shoe" | "sole" | "bag" | "frame" | "hat" | "scarf";
type V3 = readonly [number, number, number];
/** key names a shape shared by everyone who wears it; scale (about pivot, in joint space) is per look. */
export interface Piece { bone: Bone; key: string; slot: Slot; scale: V3; pivot: V3 }

/** Ring of a loft: height, radii across and front to back, and the ring center offset. */
interface Ring { y: number; rx: number; rz: number; x?: number; z?: number }

/** Tube through elliptical rings stacked along y, k = 0 facing +z. Caps fan from the ring center.
 * Babylon is left handed, so seen from outside every triangle winds clockwise. */
export function loft(rings: readonly Ring[], seg: number, capBottom = true, capTop = true): Geo {
  const positions: number[] = [], indices: number[] = [];
  for (const r of rings) for (let k = 0; k < seg; k++) {
    const a = (2 * Math.PI * k) / seg;
    positions.push((r.x ?? 0) + r.rx * Math.sin(a), r.y, (r.z ?? 0) + r.rz * Math.cos(a));
  }
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < seg; k++) {
    const a = i * seg + k, b = i * seg + ((k + 1) % seg), c = a + seg, d = b + seg;
    indices.push(a, c, b, b, c, d);
  }
  const cap = (ring: number, top: boolean) => {
    const r = rings[ring]!, o = positions.length / 3;
    positions.push(r.x ?? 0, r.y, r.z ?? 0);
    for (let k = 0; k < seg; k++) {
      const a = ring * seg + k, b = ring * seg + ((k + 1) % seg);
      indices.push(...(top ? [o, b, a] : [o, a, b]));
    }
  };
  if (capBottom) cap(0, false);
  if (capTop) cap(rings.length - 1, true);
  return { positions, indices };
}

/** Ellipsoid from three rings and two caps: about 6 * seg triangles. */
export const ellipsoid = (x: number, y: number, z: number, rx: number, ry: number, rz: number, seg = 6): Geo =>
  loft([{ y: y - ry * 0.75, rx: rx * 0.66, rz: rz * 0.66, x, z }, { y, rx, rz, x, z }, { y: y + ry * 0.75, rx: rx * 0.66, rz: rz * 0.66, x, z }], seg);

/** Box from a 4 sided loft, 16 triangles. The loft puts corners on the axes, so a 45 degree turn lines the faces up with x and z. */
export function box(w: number, h: number, d: number, x = 0, y = 0, z = 0): Geo {
  const r = Math.SQRT1_2, c = Math.SQRT1_2;
  return move(loft([{ y: -0.5, rx: r, rz: r }, { y: 0.5, rx: r, rz: r }], 4), (p) => [x + w * (p[0] * c + p[2] * c), y + h * p[1], z + d * (p[2] * c - p[0] * c)]);
}

export function move(g: Geo, f: (p: V3) => V3): Geo {
  const positions: number[] = [];
  for (let i = 0; i < g.positions.length; i += 3) positions.push(...f([g.positions[i]!, g.positions[i + 1]!, g.positions[i + 2]!]));
  return { positions, indices: g.indices };
}

export const rotX = (angle: number, cy = 0, cz = 0) => (p: V3): V3 => {
  const c = Math.cos(angle), s = Math.sin(angle), y = p[1] - cy, z = p[2] - cz;
  return [p[0], cy + y * c - z * s, cz + y * s + z * c];
};
export const rotZ = (angle: number, cx = 0, cy = 0) => (p: V3): V3 => {
  const c = Math.cos(angle), s = Math.sin(angle), x = p[0] - cx, y = p[1] - cy;
  return [cx + x * c - y * s, cy + x * s + y * c, p[2]];
};

export function join(...parts: Geo[]): Geo {
  const out: Geo = { positions: [], indices: [] };
  for (const g of parts) {
    const o = out.positions.length / 3;
    out.positions.push(...g.positions);
    out.indices.push(...g.indices.map((i) => i + o));
  }
  return out;
}

/** Scales a piece about its pivot. */
export function scaleGeo(g: Geo, s: V3, p: V3): Geo {
  return move(g, (v) => [p[0] + (v[0] - p[0]) * s[0], p[1] + (v[1] - p[1]) * s[1], p[2] + (v[2] - p[2]) * s[2]]);
}

const mirrorX = (g: Geo): Geo => { // mirrored copy, winding flipped so it still faces out
  const m = move(g, (p) => [-p[0], p[1], p[2]]);
  const indices: number[] = [];
  for (let i = 0; i < m.indices.length; i += 3) indices.push(m.indices[i]!, m.indices[i + 2]!, m.indices[i + 1]!);
  return { positions: m.positions, indices };
};
const pair = (g: Geo): Geo => join(g, mirrorX(g));

// Joint space: the torso joint is the hip center, the head joint the neck base 0.58 above it, the arm joints hang from the shoulder
// and elbow, leg joints from hip, knee and ankle. Bones run down -y; the face looks +z. Lengths match CONFIG.riderBody.
const HEAD: readonly Ring[] = [
  { y: 0.072, rx: 0.03, rz: 0.022, z: 0.056 }, { y: 0.09, rx: 0.052, rz: 0.055, z: 0.04 }, { y: 0.12, rx: 0.066, rz: 0.08, z: 0.022 },
  { y: 0.16, rx: 0.074, rz: 0.094, z: 0.01 }, { y: 0.2, rx: 0.077, rz: 0.1, z: 0.004 }, { y: 0.245, rx: 0.075, rz: 0.098 },
  { y: 0.28, rx: 0.061, rz: 0.082, z: -0.005 }, { y: 0.305, rx: 0.032, rz: 0.044, z: -0.01 },
];
const TORSO_M: readonly Ring[] = [
  { y: -0.01, rx: 0.19, rz: 0.112 }, { y: 0.16, rx: 0.185, rz: 0.106 }, { y: 0.28, rx: 0.188, rz: 0.108, z: 0.006 }, { y: 0.39, rx: 0.194, rz: 0.11, z: 0.008 },
  { y: 0.47, rx: 0.255, rz: 0.1 }, { y: 0.535, rx: 0.245, rz: 0.082, z: -0.008 }, { y: 0.58, rx: 0.13, rz: 0.066, z: -0.01 }, { y: 0.6, rx: 0.055, rz: 0.05, z: -0.005 },
];
const TORSO_F: readonly Ring[] = [
  { y: -0.01, rx: 0.188, rz: 0.11 }, { y: 0.16, rx: 0.17, rz: 0.1 }, { y: 0.27, rx: 0.172, rz: 0.102, z: 0.008 }, { y: 0.35, rx: 0.178, rz: 0.114, z: 0.018 },
  { y: 0.46, rx: 0.24, rz: 0.097, z: 0.006 }, { y: 0.53, rx: 0.23, rz: 0.08, z: -0.008 }, { y: 0.575, rx: 0.12, rz: 0.064, z: -0.01 }, { y: 0.595, rx: 0.05, rz: 0.047, z: -0.005 },
];
const PELVIS: readonly Ring[] = [
  { y: -0.1, rx: 0.14, rz: 0.08 }, { y: -0.03, rx: 0.164, rz: 0.097 }, { y: 0.05, rx: 0.136, rz: 0.088 },
];
const scaleRings = (rings: readonly Ring[], s: number, dz = 0): Ring[] => rings.map((r) => ({ ...r, rx: r.rx * s, rz: r.rz * s, z: (r.z ?? 0) * s + dz }));
/** Hair shell: the top of the head grown by s, its rim raised in front so the hairline sits on the forehead and the nape drops.
 * Grown upward too, and never rotated, or the skull shows through in patches. */
const shell = (s: number, fromY: number, tilt: number, seg = 10): Geo => {
  const rings = scaleRings(HEAD.filter((r) => r.y >= fromY), s).map((r) => ({ ...r, y: r.y + (s - 1) * 0.15 }));
  const g = loft(rings, seg, false, true);
  for (let k = 0; k < seg; k++) g.positions[k * 3 + 1] = Math.min(rings[1]!.y - 0.003, rings[0]!.y + Math.cos((2 * Math.PI * k) / seg) * tilt * 0.11);
  return g;
};
const SHORT_CAP = () => shell(1.07, 0.19, 0.36);

const FOOT_BACK = -0.075, FOOT_FRONT = 0.215, GROUND = -0.08; // ankle joint space, sole on the ground at riderBody.ankle below
/** Loft along z (heel to toe) as rings of half width w and half height h centered at height cy. */
const alongZ = (rings: readonly { z: number; w: number; h: number; cy: number }[], seg: number): Geo =>
  move(loft(rings.map((r) => ({ y: r.z, rx: r.w, rz: r.h, z: -r.cy })), seg), rotX(Math.PI / 2));
const SHOE_LOW = (): Geo => alongZ([
  { z: FOOT_BACK, w: 0.03, h: 0.02, cy: -0.045 }, { z: -0.05, w: 0.044, h: 0.028, cy: -0.04 }, { z: 0.06, w: 0.048, h: 0.023, cy: -0.045 },
  { z: 0.16, w: 0.05, h: 0.017, cy: -0.052 }, { z: FOOT_FRONT, w: 0.03, h: 0.01, cy: -0.058 },
], 7);

const EYE_X = 0.032, EYE_Y = 0.197, LENS_Z = 0.11;
/** Arms back to the ears and the bridge over the nose. */
const frames = (): Geo => join(pair(box(0.006, 0.006, 0.11, 0.073, EYE_Y + 0.004, 0.055)), pair(box(0.02, 0.005, 0.005, 0.064, EYE_Y + 0.004, LENS_Z)), box(0.018, 0.005, 0.005, 0, EYE_Y + 0.006, LENS_Z));
/** A lens rim of straight sides around one eye. */
const rim = (sides: number, r: number): Geo => join(...Array.from({ length: sides }, (_, i) =>
  move(box(2 * r * Math.tan(Math.PI / sides) + 0.002, 0.004, 0.004, EYE_X, EYE_Y + r, LENS_Z), rotZ((i * 2 * Math.PI) / sides, EYE_X, EYE_Y))));

/** A strap through the points: a thin four sided tube per segment. Each is built bottom to top so it always faces out. */
const strap = (points: readonly V3[], w: number): Geo => join(...points.slice(1).map((q, i) => {
  const [a, b] = points[i]![1] <= q[1] ? [points[i]!, q] : [q, points[i]!];
  return loft([a, b].map(([x, y, z]) => ({ y, rx: w / 2, rz: 0.01, x, z })), 4);
}));

/** Six sided tube with a flat face to the front, for limbs and pant legs. */
const hex = (rings: readonly Ring[], capBottom = true, capTop = true): Geo => move(loft(rings, 6, capBottom, capTop), (p) => {
  const c = Math.cos(Math.PI / 6), s = Math.sin(Math.PI / 6);
  return [p[0] * c + p[2] * s, p[1], p[2] * c - p[0] * s];
});

const GEO: Record<string, () => Geo> = {
  "head.glasses.round": () => join(frames(), pair(rim(6, 0.021))),
  "head.glasses.square": () => join(frames(), pair(rim(4, 0.019))),
  "head.glasses.shades": () => join(frames(), pair(box(0.044, 0.028, 0.005, EYE_X, EYE_Y, LENS_Z))),
  "head.hat.cap": () => join(shell(1.15, 0.24, 0.15), box(0.11, 0.008, 0.08, 0, 0.262, 0.14)),
  "head.hat.beanie": () => join(shell(1.17, 0.2, 0.36), ellipsoid(0, 0.35, -0.04, 0.028, 0.028, 0.028, 6)),
  "head.hat.bucket": () => join(shell(1.15, 0.24, 0.1), loft([{ y: 0.225, rx: 0.14, rz: 0.155 }, { y: 0.262, rx: 0.088, rz: 0.11 }], 10, false, false)),
  "head.phones": () => join(pair(ellipsoid(0.09, 0.19, -0.005, 0.018, 0.036, 0.028, 6)),
    ...Array.from({ length: 7 }, (_, i) => { const a = ((i + 0.5) / 7) * Math.PI, x = 0.092 * Math.cos(a), y = 0.2 + 0.117 * Math.sin(a); // band arching over the head
      return move(box(0.052, 0.012, 0.022, x, y, -0.005), rotZ(Math.atan2(0.117 * Math.cos(a), -0.092 * Math.sin(a)), x, y)); })),
  "torso.scarf": () => join(loft([{ y: 0.535, rx: 0.1, rz: 0.088 }, { y: 0.58, rx: 0.086, rz: 0.078 }, { y: 0.635, rx: 0.062, rz: 0.06 }], 10, false, false),
    box(0.065, 0.24, 0.022, 0.045, 0.43, 0.128)),
  "head.skin": () => join(
    loft(HEAD, 10, true, true),
    loft([{ y: -0.04, rx: 0.058, rz: 0.056 }, { y: 0.05, rx: 0.054, rz: 0.05, z: 0.004 }, { y: 0.11, rx: 0.048, rz: 0.048, z: -0.01 }], 8, false, false), // neck
    pair(ellipsoid(0.074, 0.19, -0.008, 0.012, 0.028, 0.018, 5)), // ears
  ),
  "head.nose": () => loft([{ y: 0.2, rx: 0.008, rz: 0.005, z: 0.1 }, { y: 0.175, rx: 0.011, rz: 0.011, z: 0.108 }, { y: 0.157, rx: 0.017, rz: 0.013, z: 0.109 },
    { y: 0.148, rx: 0.012, rz: 0.007, z: 0.103 }], 6),
  "head.eyes": () => pair(ellipsoid(0.032, 0.197, 0.092, 0.012, 0.01, 0.006, 5)),
  "head.lips": () => ellipsoid(0, 0.128, 0.096, 0.019, 0.006, 0.009, 6),
  "head.brows": () => pair(move(box(0.028, 0.005, 0.008, 0.032, 0.224, 0.095), rotZ(-0.12, 0.032, 0.224))),
  "head.hair.buzz": () => shell(1.025, 0.2, 0.3),
  "head.hair.short": SHORT_CAP,
  "head.hair.curly": () => shell(1.2, 0.17, 0.42, 12),
  "head.hair.long": () => join(SHORT_CAP(), loft([{ y: -0.05, rx: 0.07, rz: 0.022, z: -0.075 }, { y: 0.06, rx: 0.084, rz: 0.04, z: -0.06 },
    { y: 0.16, rx: 0.088, rz: 0.06, z: -0.042 }, { y: 0.25, rx: 0.078, rz: 0.07, z: -0.03 }], 8, true, false)),
  "head.hair.ponytail": () => join(SHORT_CAP(), loft([{ y: 0.03, rx: 0.008, rz: 0.008, z: -0.13 }, { y: 0.1, rx: 0.024, rz: 0.024, z: -0.135 },
    { y: 0.18, rx: 0.03, rz: 0.03, z: -0.125 }, { y: 0.22, rx: 0.024, rz: 0.024, z: -0.1 }], 6)),
  "head.hair.bun": () => join(SHORT_CAP(), ellipsoid(0, 0.29, -0.085, 0.042, 0.038, 0.042, 7)),
  "torso.male": () => loft(TORSO_M, 10),
  "torso.female": () => loft(TORSO_F, 10),
  "torso.pelvis": () => loft(PELVIS, 10),
  "torso.hood": () => join(ellipsoid(0, 0.56, -0.09, 0.12, 0.06, 0.055, 7), box(0.18, 0.1, 0.02, 0, 0.15, 0.1)), // hood behind the neck, front pocket
  "torso.collar": () => loft([{ y: 0.53, rx: 0.09, rz: 0.075, z: -0.005 }, { y: 0.6, rx: 0.066, rz: 0.06, z: -0.005 }], 10, false, false),
  "torso.skirt": () => loft([{ y: -0.36, rx: 0.23, rz: 0.19 }, { y: -0.12, rx: 0.19, rz: 0.13 }, { y: 0.06, rx: 0.155, rz: 0.1 }], 10, false, true),
  "torso.bag.backpack": () => join(
    loft([{ y: 0.08, rx: 0.11, rz: 0.045, z: -0.15 }, { y: 0.14, rx: 0.15, rz: 0.075, z: -0.17 }, { y: 0.42, rx: 0.145, rz: 0.072, z: -0.167 }, { y: 0.52, rx: 0.09, rz: 0.045, z: -0.135 }], 8),
    loft([{ y: 0.12, rx: 0.08, rz: 0.025, z: -0.235 }, { y: 0.16, rx: 0.1, rz: 0.032, z: -0.245 }, { y: 0.27, rx: 0.085, rz: 0.025, z: -0.238 }], 8), // front pocket
    pair(strap([[0.1, 0.14, -0.1], [0.11, 0.2, 0.108], [0.11, 0.36, 0.128], [0.11, 0.47, 0.11], [0.11, 0.55, 0.082], [0.11, 0.6, 0.0], [0.11, 0.52, -0.11]], 0.04))),
  "torso.bag.messenger": () => join( // satchel behind the left hip, one strap to the right shoulder
    loft([{ y: -0.1, rx: 0.12, rz: 0.04, x: -0.12, z: -0.15 }, { y: -0.06, rx: 0.14, rz: 0.055, x: -0.12, z: -0.16 }, { y: 0.14, rx: 0.14, rz: 0.055, x: -0.12, z: -0.16 }, { y: 0.17, rx: 0.12, rz: 0.04, x: -0.12, z: -0.15 }], 8),
    strap([[-0.19, 0.04, -0.05], [-0.17, 0.08, 0.11], [-0.05, 0.25, 0.118], [0.04, 0.37, 0.13], [0.11, 0.49, 0.108], [0.14, 0.55, 0.082], [0.14, 0.6, 0.0], [0.11, 0.5, -0.108], [-0.1, 0.17, -0.13]], 0.045)),
  "torso.bag.tote": () => join( // hangs from the right shoulder, outside the arm
    loft([{ y: -0.08, rx: 0.036, rz: 0.12, x: 0.315 }, { y: 0.2, rx: 0.042, rz: 0.155, x: 0.318 }], 8),
    ...[-1, 1].map((s) => strap([[0.32, 0.2, s * 0.09], [0.3, 0.47, s * 0.065], [0.225, 0.595, s * 0.04], [0.16, 0.605, 0]], 0.032))),
  "upperArm.skin": () => hex([{ y: -0.33, rx: 0.038, rz: 0.04 }, { y: -0.2, rx: 0.044, rz: 0.046 }, { y: -0.08, rx: 0.052, rz: 0.05 }, { y: -0.02, rx: 0.044, rz: 0.044 }]),
  "upperArm.sleeve": () => hex([{ y: -0.32, rx: 0.047, rz: 0.049 }, { y: -0.2, rx: 0.05, rz: 0.052 }, { y: -0.06, rx: 0.058, rz: 0.058 }, { y: 0.03, rx: 0.046, rz: 0.05 }]),
  "forearm.skin": () => join(
    hex([{ y: -0.255, rx: 0.022, rz: 0.028 }, { y: -0.16, rx: 0.032, rz: 0.036 }, { y: -0.05, rx: 0.04, rz: 0.042 }, { y: 0.035, rx: 0.036, rz: 0.036 }], false, true),
    box(0.028, 0.085, 0.074, 0, -0.3, 0.004), // palm, thin across so it faces the thigh
    box(0.022, 0.065, 0.068, 0, -0.372, 0.004), // fingers
    move(box(0.02, 0.06, 0.02, 0, -0.29, 0.052), rotX(0.35, -0.27, 0.045)), // thumb, forward and down
  ),
  "forearm.sleeve": () => hex([{ y: -0.245, rx: 0.036, rz: 0.04 }, { y: -0.1, rx: 0.044, rz: 0.048 }, { y: 0.035, rx: 0.047, rz: 0.049 }], true, false),
  "thigh.skin": () => hex([{ y: -0.47, rx: 0.042, rz: 0.044 }, { y: -0.3, rx: 0.06, rz: 0.062 }, { y: -0.1, rx: 0.077, rz: 0.08 }, { y: 0.07, rx: 0.075, rz: 0.075 }], true, false),
  "thigh.cloth": () => hex([{ y: -0.46, rx: 0.072, rz: 0.074 }, { y: -0.3, rx: 0.078, rz: 0.08 }, { y: -0.1, rx: 0.089, rz: 0.092 }, { y: 0.04, rx: 0.076, rz: 0.08 }], true, false),
  "thigh.shorts": () => hex([{ y: -0.31, rx: 0.082, rz: 0.086 }, { y: -0.1, rx: 0.093, rz: 0.096 }, { y: 0.04, rx: 0.077, rz: 0.081 }], true, false),
  "shin.skin": () => hex([{ y: -0.35, rx: 0.026, rz: 0.028 }, { y: -0.24, rx: 0.034, rz: 0.036 }, { y: -0.1, rx: 0.044, rz: 0.05, z: -0.008 }, { y: 0.03, rx: 0.042, rz: 0.042 }], true, true),
  "shin.cloth": () => hex([{ y: -0.34, rx: 0.066, rz: 0.068 }, { y: -0.1, rx: 0.07, rz: 0.072 }, { y: 0.04, rx: 0.072, rz: 0.074 }], true, true),
  "foot.low": SHOE_LOW,
  "foot.high": () => join(SHOE_LOW(), loft([{ y: -0.05, rx: 0.046, rz: 0.05 }, { y: 0.07, rx: 0.042, rz: 0.046 }], 7, false, true)),
  "foot.sole": () => alongZ([{ z: FOOT_BACK - 0.005, w: 0.036, h: 0.008, cy: GROUND + 0.008 }, { z: -0.04, w: 0.048, h: 0.009, cy: GROUND + 0.008 },
    { z: 0.16, w: 0.054, h: 0.009, cy: GROUND + 0.008 }, { z: FOOT_FRONT + 0.006, w: 0.03, h: 0.008, cy: GROUND + 0.008 }], 6),
};

const cache = new Map<string, Geo>();
/** Shape of a piece key, built once. */
export function pieceGeo(key: string): Geo {
  let g = cache.get(key);
  if (!g) {
    const make = GEO[key];
    if (!make) throw new Error(`unknown body piece ${key}`);
    g = make();
    cache.set(key, g);
  }
  return g;
}
export const PIECE_KEYS: readonly string[] = Object.keys(GEO);

const ONE: V3 = [1, 1, 1], ORIGIN: V3 = [0, 0, 0];

/** The pieces a look wears, each once (limbs and feet are worn on both sides). */
export function lookPieces(l: Look): Piece[] {
  const face = HERITAGES[l.heritage]!.face, build = BUILDS[l.build]!, top = TOPS[l.top]!, bottom = BOTTOMS[l.bottom]!.id, shoes = SHOES[l.shoes]!;
  const longSleeve = top.longSleeve, limb = build.limb * (l.female ? 0.93 : 1);
  const tx = build.torso[0], tz = build.torso[1], hips: V3 = [tx * (l.female ? 1.1 : 1), 1, tz * (l.female ? 1.03 : 1)];
  const out: Piece[] = [];
  const add = (bone: Bone, key: string, slot: Slot, scale: V3 = ONE, pivot: V3 = ORIGIN) => out.push({ bone, key: `${bone}.${key}`, slot, scale, pivot });
  const head: V3 = [face.headW, 1, 1];
  add("head", "skin", "skin", head);
  add("head", "nose", "nose", [face.noseW, 1, face.noseP], [0, 0.17, 0.1]);
  add("head", "eyes", "eye", [face.headW, face.eyeH, 1], [0, 0.197, 0.092]);
  add("head", "lips", "lip", [1 + (face.lips - 1) * 0.3, face.lips, face.lips], [0, 0.128, 0.092]);
  add("head", "brows", "brow", head);
  const hat = HATS[l.hat]!.id, hair = HAIR_STYLES[l.hairStyle]!.id;
  add("head", `hair.${hat !== "none" && (hair === "curly" || hair === "bun") ? "short" : hair}`, "hair", head); // tall hair would poke through a hat
  if (hat !== "none") add("head", `hat.${hat}`, "hat", head);
  const glasses = GLASSES[l.glasses]!.id;
  if (glasses !== "none") add("head", `glasses.${glasses}`, "frame", head);
  if (l.headphones) add("head", "phones", "frame", head);
  if (l.scarf) add("torso", "scarf", "scarf", [tx, 1, tz]);
  add("torso", l.female ? "female" : "male", "top", [tx, 1, tz]);
  add("torso", "pelvis", "bottom", hips);
  if (top.id === "hoodie") add("torso", "hood", "top", [tx, 1, tz]);
  else if (top.collar) add("torso", "collar", "top", [tx, 1, tz]);
  if (bottom === "skirt") add("torso", "skirt", "bottom", hips);
  const bag = BAGS[l.bag]!.id;
  if (bag !== "none") add("torso", `bag.${bag}`, "bag", [tx, 1, tz]);
  const thick: V3 = [limb, 1, limb];
  if (!longSleeve) add("upperArm", "skin", "skin", thick);
  add("upperArm", "sleeve", "top", longSleeve ? thick : [limb, 0.42, limb]);
  add("forearm", "skin", "skin", thick);
  if (longSleeve) add("forearm", "sleeve", "top", thick);
  if (bottom !== "pants") add("thigh", "skin", "skin", thick);
  if (bottom !== "skirt") add("thigh", bottom === "shorts" ? "shorts" : "cloth", "bottom", thick);
  add("shin", bottom === "pants" ? "cloth" : "skin", bottom === "pants" ? "bottom" : "skin", thick);
  add("foot", shoes.high ? "high" : "low", "shoe");
  add("foot", "sole", "sole");
  return out;
}

export const SIDED: ReadonlySet<Bone> = new Set(["upperArm", "forearm", "thigh", "shin", "foot"]);

const FRAME = [0.09, 0.09, 0.1] as const, EYE: readonly [number, number, number] = [0.07, 0.055, 0.05], LIGHT_SOLE = [0.93, 0.92, 0.9] as const, DARK_SOLE = [0.16, 0.14, 0.13] as const;
/** Color of a slot for a look. Face details are tints of the skin and hair so they suit every tone. */
export function slotColor(l: Look, slot: Slot): RGB {
  const skin = SKIN_TONES[l.skin]!, hair = HAIR_COLORS[l.hair]!, tint = (c: RGB, k: V3): RGB => [c[0] * k[0], c[1] * k[1], c[2] * k[2]];
  switch (slot) {
    case "skin": return skin;
    case "nose": return tint(skin, [0.96, 0.95, 0.95]);
    case "lip": return tint(skin, [0.84, 0.66, 0.64]);
    case "eye": return EYE;
    case "brow": return tint(hair, [0.75, 0.75, 0.75]);
    case "hair": return hair;
    case "top": return CLOTH_COLORS[l.cloth]!;
    case "bottom": return BOTTOM_COLORS[l.bottomColor]!;
    case "shoe": return SHOE_COLORS[l.shoeColor]!;
    case "sole": return SHOES[l.shoes]!.darkSole ? DARK_SOLE : LIGHT_SOLE;
    case "bag": return BAG_COLORS[l.bagColor]!;
    case "frame": return FRAME;
    case "hat": return CLOTH_COLORS[l.hatColor]!;
    case "scarf": return CLOTH_COLORS[l.scarfColor]!;
  }
}
