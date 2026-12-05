import { gridPoint, toGrid } from "../../shared/grid";
import { WEST_END_TOWER as T, WEST_END_TOWER_SHOULDERS } from "../../shared/westEndTower";
import { CONFIG } from "../core/config";
import { addFeatureWindow, addOpenLantern } from "./buildingCollegiate";
import { addFlatRoof, emptyMesh, tri, vert, type Earcut, type MeshData, type Pt, type V } from "./buildingGeometry";
import { face, gothicArch } from "./buildingMasonry";
import { addBand, addBox, addPyramid } from "./buildingParts";

const K = CONFIG.westEndTower;
const S = CONFIG.massing.tones;
const TAU = 2 * Math.PI;
const SIDE_COUNT = 8;
const HALF_FACE = T.apothem * Math.tan(Math.PI / SIDE_COUNT);
const edgeOut = 0.09;
const rect = (a: number, b: number, y: number, top: number): Pt[] => [[a, y], [b, y], [b, top], [a, top]];

function lancet(center: number, width: number, foot: number, spring: number, top: number): Pt[] {
  const half = width / 2;
  return [[center - half, foot], [center + half, foot], ...Array.from({ length: K.archSamples + 1 }, (_, i): Pt => {
    const t = 1 - 2 * i / K.archSamples;
    return [center + t * half, spring + (top - spring) * gothicArch(t)];
  })];
}

function octagon(grid: number, u: number, w: number, apothem: number): Pt[] {
  const radius = apothem / Math.cos(Math.PI / SIDE_COUNT);
  return Array.from({ length: SIDE_COUNT }, (_, i) => {
    const angle = (i + 0.5) * TAU / SIDE_COUNT;
    return gridPoint(grid, u + radius * Math.cos(angle), w + radius * Math.sin(angle));
  });
}

function wallFrame(a: Pt, b: Pt, ground: number) {
  const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const tx = (b[0] - a[0]) / length, tz = (b[1] - a[1]) / length;
  const normal: V = [-tz, 0, tx];
  const at = (s: number, y: number, depth = 0): V => [x + tx * s + normal[0] * depth, ground + y, z + tz * s + normal[2] * depth];
  return { at, length, normal, yaw: Math.atan2(normal[0], normal[2]) };
}

type Frame = ReturnType<typeof wallFrame>;

function panel(mesh: MeshData, frame: Frame, outline: readonly Pt[], holes: readonly Pt[][], depth: number,
  color: readonly number[], cut: Earcut, inside = false): void {
  const n: V = inside ? [-frame.normal[0], 0, -frame.normal[2]] : frame.normal;
  const shape = [...outline, ...holes.flat()];
  let next = outline.length;
  const offsets = holes.map((hole) => { const start = next; next += hole.length; return start; });
  const tris = cut(shape.flat(), offsets);
  const vertices = shape.map(([s, y]) => vert(mesh, frame.at(s, y, depth), n, [0, 0], color));
  for (let i = 0; i < tris.length; i += 3) tri(mesh, vertices[tris[i]!]!, vertices[tris[i + 1]!]!, vertices[tris[i + 2]!]!, n);
}

function reveals(mesh: MeshData, frame: Frame, hole: readonly Pt[]): void {
  for (let i = 0; i < hole.length; i++) {
    const p = hole[i]!, q = hole[(i + 1) % hole.length]!;
    const a = frame.at(...p), b = frame.at(...q);
    const [, , tz] = frame.normal;
    const dx = q[0] - p[0], dy = q[1] - p[1], length = Math.hypot(dx, dy);
    const normal: V = [-tz * dy / length, dx / length, frame.normal[0] * dy / length];
    face(mesh, [a, b, frame.at(...q, -K.shellDepth), frame.at(...p, -K.shellDepth)], normal, K.shadedStone);
  }
}

function disk(frame: Frame, s: number, y: number, radius: number, depth: number, lobes = 0): V[] {
  return Array.from({ length: 24 }, (_, i) => {
    const angle = i * TAU / 24;
    const r = radius * (lobes ? 0.86 + 0.14 * Math.cos(lobes * angle) : 1);
    return frame.at(s + Math.cos(angle) * r, y + Math.sin(angle) * r, depth);
  });
}

function course(mesh: MeshData, frame: Frame, width: number, y: number, height: number, depth: number,
  color: readonly number[] = K.trim, s = 0): void {
  const [x, low, z] = frame.at(s, y, depth / 2);
  addBox(mesh, x, low, z, width, height, depth, frame.yaw, color);
}

function addShoulderPier(mesh: MeshData, frame: Frame, station: number, foot: number, eave: number): void {
  const p = K.shoulderPier;
  const shaftBase = foot + p.plinthHeight;
  const collarBase = eave - p.collarDrop;
  const capBase = collarBase + p.collarHeight;
  course(mesh, frame, p.plinthWidth, foot, p.plinthHeight, p.plinthDepth, K.trim, station);
  course(mesh, frame, p.shaftWidth, shaftBase, collarBase - shaftBase, p.shaftDepth, K.limestone, station);
  course(mesh, frame, p.ribWidth, shaftBase, collarBase - shaftBase, p.ribDepth, K.trim, station);
  course(mesh, frame, p.collarWidth, collarBase, p.collarHeight, p.collarDepth, K.trim, station);
  const [x, y, z] = frame.at(station, capBase, p.collarDepth / 2);
  addPyramid(mesh, x, y, z, p.collarDepth / 2, p.capRise, frame.yaw, K.trim);
}

function lathe(mesh: MeshData, x: number, z: number, profile: readonly Pt[], color: readonly number[],
  count: number, inside = false): void {
  for (let j = 1; j < profile.length; j++) {
    const [r0, y0] = profile[j - 1]!, [r1, y1] = profile[j]!;
    const h = y1 - y0, d = r0 - r1, length = Math.hypot(h, d);
    for (let i = 0; i < count; i++) {
      const a = i * TAU / count, b = (i + 1) * TAU / count, mid = (a + b) / 2;
      const p = (r: number, y: number, angle: number): V => [x + r * Math.cos(angle), y, z + r * Math.sin(angle)];
      const sign = inside ? -1 : 1;
      const points = [p(r0, y0, a), p(r0, y0, b), p(r1, y1, b), p(r1, y1, a)];
      if (!r0) points.splice(1, 1);
      if (!r1) points.pop();
      face(mesh, points, [sign * h * Math.cos(mid) / length, sign * d / length, sign * h * Math.sin(mid) / length], color);
    }
  }
}

function addAshlar(mesh: MeshData, f: Frame, spring: number, tip: number): void {
  const joint = (left: number, right: number, low: number, high: number) =>
    face(mesh, rect(left, right, low, high).map(([x, y]) => f.at(x, y, 0.012)), f.normal, K.mortar);
  const outsideArch = (y: number) => {
    if (y > tip) return 0;
    const rise = Math.max(0, (y - spring) / (tip - spring));
    return 2.075 * (2 * Math.sqrt(1 - 0.75 * rise * rise) - 1) + 0.04;
  };
  const edge = HALF_FACE - 0.22;
  for (let row = 0; row < 14; row++) {
    const low = 82.53 + 0.59 * row;
    const gap = outsideArch(low);
    if (gap) {
      joint(-edge, -gap, low, low + 0.026);
      joint(gap, edge, low, low + 0.026);
    } else joint(-edge, edge, low, low + 0.026);
    for (let x = -1.98 + (row % 2) * 0.32; x < edge; x += 0.66) {
      if (Math.abs(x) > gap + 0.03) joint(x, x + 0.024, low, low + 0.59);
    }
  }
}

function addCrown(mesh: MeshData, accents: MeshData, grid: number, base: number, cut: Earcut): void {
  const [u, w] = T.center;
  const ring = octagon(grid, u, w, T.apothem), center = gridPoint(grid, u, w);
  addFlatRoof(mesh, ring, [], base + T.deck, K.serviceMetal, cut);
  addFlatRoof(mesh, ring, [], base + T.deck - 0.31, K.interior, cut, undefined, true);
  const sill = 82.67, spring = 86.62, tip = 88.86;
  const lights = [-0.89, 0.89].map((x) => lancet(x, 1.52, sill, spring, tip));
  const slots = [-1.55, -0.52, 0.52, 1.55].map((x) => rect(x - 0.235, x + 0.235, 91.72, 92.69));
  const insideHalf = (T.apothem - K.shellDepth) * Math.tan(Math.PI / SIDE_COUNT);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i]!, b = ring[(i + 1) % ring.length]!;
    const f = wallFrame(a, b, base);
    const holes = [...lights, ...slots];
    panel(mesh, f, rect(-HALF_FACE, HALF_FACE, T.chamber, T.rim), holes, 0, K.limestone, cut);
    panel(mesh, f, rect(-insideHalf, insideHalf, T.chamber, T.rim), holes, -K.shellDepth, K.interior, cut, true);
    for (const hole of holes) reveals(mesh, f, hole);
    // The pair is set into one pointed stone surround, with a small carved roundel above the mullion.
    const surround = lancet(0, 4.15, 82.49, 87.12, 89.91);
    addAshlar(mesh, f, 87.12, 89.91);
    panel(accents, f, surround, lights, K.reveal, K.trim, cut);
    for (const line of lights) panel(accents, f, lancet(line[0]![0] + 0.76, 1.66, sill - 0.05, spring + 0.08, tip + 0.13), [line], 0.17, K.shadedStone, cut);
    face(accents, disk(f, 0, 89.29, 0.28, 0.18), f.normal, K.shadedStone);
    face(accents, disk(f, 0, 89.29, 0.20, 0.20, 4), f.normal, K.trim);
    for (const x of [-0.89, 0.89]) for (let y = 85.62; y < 87.72; y += 0.24) {
      const width = y > spring ? 1.10 : 1.42;
      const [px, low, pz] = f.at(x, y, -0.28);
      addBox(mesh, px, low, pz, width, 0.09, 0.19, f.yaw, S.iron);
    }
    course(accents, f, f.length, 90.98, 0.26, 0.28);
    course(accents, f, f.length, 92.85, 0.21, 0.28);
    const [x, z] = a;
    const heading = Math.atan2(x - center[0], z - center[1]);
    addBox(accents, x, base + 82.10, z, 0.68, 10.96, 0.67, heading, K.trim);
    addBox(accents, x, base + 92.91, z, 0.48, 0.54, 0.48, heading, K.limestone);
    addBox(accents, x, base + 93.41, z, 0.60, 0.13, 0.58, heading, K.trim);
    addPyramid(accents, x, base + 93.54, z, 0.27, T.peak - 93.54, heading, K.trim);
  }
  const innerRing = octagon(grid, u, w, T.apothem - K.shellDepth);
  addFlatRoof(mesh, ring, [innerRing], base + T.rim, K.trim, cut);
}

function addUpperStonework(mesh: MeshData, accents: MeshData, grid: number, base: number, cut: Earcut): void {
  const brick = [...CONFIG.facade.palette.brick_rothschild.base, 1];
  const rings = [T.shaft, ...WEST_END_TOWER_SHOULDERS].map(({ u: [u0, u1], w: [w0, w1], chamfer: c }) => {
    const plan = [[u0 + c, w0], [u1 - c, w0], [u1, w0 + c], [u1, w1 - c],
      [u1 - c, w1], [u0 + c, w1], [u0, w1 - c], [u0, w0 + c]] as const;
    return plan.map(([u, w]) => gridPoint(grid, u, w));
  });
  for (const [tier, { y0, eave }] of WEST_END_TOWER_SHOULDERS.entries()) {
    const below = rings[tier]!;
    const ring = rings[tier + 1]!;
    const upper = eave === T.chamber;
    const fits = (y: number, height: number) => y >= y0 && y + height <= eave;
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length;
      const a = ring[i]!, b = ring[j]!;
      const f = wallFrame(a, b, base);
      // Cap the setback from the shaft or the previous window tier.
      const c = below[i]!, d = below[j]!;
      const run = (c[0] - a[0]) * f.normal[0] + (c[1] - a[1]) * f.normal[2];
      const rise = 0.22, slant = Math.hypot(run, rise);
      const normal: V = [f.normal[0] * rise / slant, run / slant, f.normal[2] * rise / slant];
      const low = base + y0 + 0.015, high = low + rise;
      face(mesh, [[c[0], low, c[1]], [d[0], low, d[1]], [b[0], high, b[1]], [a[0], high, a[1]]], normal, brick);
      const window = (s: number, y: number, width: number, height: number, arch: number, columns = 1): void => {
        if (!fits(y, height)) return;
        const [x, low, z] = f.at(s, y, 0.03);
        addFeatureWindow(mesh, { x, y: low, z, nx: f.normal[0], nz: f.normal[2], width, height, arch,
          depth: 0.16, columns, profile: arch ? "tracery" : "sash", lancets: arch > 0 && columns > 1 });
      };
      if (i % 2) {
        for (const y of [63.10, 67.42, 71.30]) window(0, y, 1.15, 2.12, 0);
        for (const y of [69.75, 75.76, 78.88]) {
          if (fits(y, 0.13)) course(accents, f, f.length - 0.08, y, 0.13, 0.19, K.limestone);
        }
        for (const y of [73.25, 73.59, 73.93, 79.27, 79.61, 80.38]) {
          if (!fits(y, 0.33)) continue;
          for (const s of [-1.02, 0, 1.02]) face(accents, [f.at(s - 0.52, y, edgeOut), f.at(s, y + 0.33, edgeOut),
            f.at(s + 0.52, y, edgeOut), f.at(s + 0.36, y, edgeOut), f.at(s, y + 0.18, edgeOut), f.at(s - 0.36, y, edgeOut)], f.normal, K.limestone);
        }
        if (upper) {
          const [x, , z] = f.at(0, 0, 0.18);
          const [u, w] = toGrid(grid, x, z);
          const turret = octagon(grid, u, w, 0.75);
          addBand(accents, turret, base + 81.23, base + 82.02, 0, K.limestone);
          addOpenLantern(accents, turret, base + 81.97, base + 83.91, cut);
          lathe(accents, x, z,
            [[0.84, base + 83.78], [0.82, base + 84.10], [0.10, base + 85.52], [0, base + 85.72]], K.trim, SIDE_COUNT);
        }
        continue;
      }

      const bays = [-f.length * 0.33, 0, f.length * 0.33];
      for (const s of bays) {
        const main = s === 0;
        const width = f.length * (main ? 0.36 : 0.18);
        window(s, 62.78, width * 0.85, 3.05, 0.75, main ? 2 : 1);
        window(s, 67.04, width * 0.80, 2.47, 0, main ? 2 : 1);
        window(s, 71.79, width * 0.91, 2.48, 0.76, main ? 2 : 1);
        window(s, 74.98, width, main ? 4.86 : 4.20, 1.30, main ? 4 : 1);
        if (fits(66.56, 0.42)) face(accents, disk(f, s, 66.77, 0.21, 0.18, 4), f.normal, K.trim);
      }
      const nearCorner = f.length / 2 - K.shoulderPier.edgeInset;
      addShoulderPier(accents, f, -nearCorner, y0 + 0.18, eave);
      addShoulderPier(accents, f, nearCorner, y0 + 0.18, eave);
      for (const fraction of [-0.175, 0.175]) {
        const s = fraction * f.length;
        const low = y0 + 0.18, high = eave - (upper ? 0.65 : 0.17);
        const pierWidth = upper ? 0.34 : 0.41;
        course(accents, f, pierWidth, low, high - low, 0.28, K.limestone, s);
        if (upper) {
          const [x, top, z] = f.at(s, high, 0.15);
          addPyramid(accents, x, top, z, pierWidth * 0.74, 0.88, f.yaw, K.trim);
        }
      }
      for (const [row, y] of [79.54, 80.58, 81.04, 81.50].entries()) {
        if (!fits(y - 0.31, 0.62)) continue;
        for (let s = -f.length / 2 + 0.37 + (row % 2) * 0.34; s < f.length / 2 - 0.30; s += 0.68) {
          if (row === 0 && Math.abs(s) < f.length * 0.18) continue;
          face(accents, [f.at(s - 0.32, y, 0.055), f.at(s, y - 0.32, 0.055),
            f.at(s + 0.32, y, 0.055), f.at(s, y + 0.32, 0.055)], f.normal, K.trim);
        }
      }
    }
  }

  const shaft = T.shaft;
  const [sl, sr] = shaft.u, [sf, sb] = shaft.w;
  const sc = shaft.chamfer;
  const corners = [[[sr - sc, sf], [sr, sf + sc]], [[sr, sb - sc], [sr - sc, sb]],
    [[sl + sc, sb], [sl, sb - sc]], [[sl, sf + sc], [sl + sc, sf]]] as const;
  for (const [a, b] of corners) {
    const f = wallFrame(gridPoint(grid, ...a), gridPoint(grid, ...b), base);
    for (const y of [25.2, 29.05, 33.15, 37.28, 41.45, 45.63, 49.77, 53.93, 58.11]) {
      const [x, low, z] = f.at(0, y);
      addFeatureWindow(mesh, { x, y: low, z, nx: f.normal[0], nz: f.normal[2], width: 1.08,
        height: 2.17, columns: 1, profile: "sash" });
      course(mesh, f, f.length - 0.18, y - 0.16, 0.09, 0.13);
    }
  }
}

function addInteriorAndRoof(mesh: MeshData, grid: number, base: number): void {
  const box = (u: number, w: number, y: number, spanU: number, spanW: number, height: number, color: readonly number[]) => {
    const [x, z] = gridPoint(grid, u, w);
    addBox(mesh, x, base + y, z, spanW, height, spanU, grid * Math.PI / 180, color);
  };
  const [u, w] = T.center;
  const [x, z] = gridPoint(grid, u, w);
  const profile = (points: Pt[]) => points.map(([r, y]): Pt => [r, base + y]);
  lathe(mesh, x, z, profile([[1.63, 84.6], [1.65, 84.74], [1.40, 85.02], [1.14, 85.43],
    [0.99, 86.02], [0.88, 86.77], [0.68, 87.12], [0.32, 87.31], [0, 87.40]]), K.bronze, K.bellSegments);
  lathe(mesh, x, z, profile([[1.55, 84.60], [1.35, 84.88], [1.09, 85.4], [0.86, 86.10],
    [0.62, 86.69], [0, 87.04]]), K.bellInterior, K.bellSegments, true);
  lathe(mesh, x, z, profile([[1.55, 84.60], [1.63, 84.60]]), K.bronze, K.bellSegments);
  lathe(mesh, x, z, profile([[0, 84.48], [0.23, 84.60], [0.24, 84.80], [0.12, 84.99], [0.08, 86.90]]), K.bellInterior, 16);
  box(u, w, 87.34, 0.30, 0.36, 1.04, S.iron);
  box(u, w, 88.30, 2 * (T.apothem - K.shellDepth), 0.49, 0.46, S.iron);
  for (const offset of [-5.74, 5.74]) box(u + offset, w, 87.75, 0.34, 1.19, 0.81, K.shadedStone);

  box(T.elevator.u - 0.57, T.elevator.w, T.chamber, 1.14, 1.73, 2.74, K.serviceMetal);
  for (const y of [T.chamber, T.deck]) {
    const hatch = T.upperHatch;
    box(hatch.u, hatch.w - 0.37, y, 1.47, 0.74, y === T.deck ? 2.22 : 2.56, K.serviceMetal);
  }
  // Sheet-metal air handlers and a stepped duct leave a continuous walk around the railing.
  box(u - 0.53, w - 0.40, T.deck, 3.21, 2.25, 0.75, K.serviceMetal);
  box(u + 1.54, w + 0.45, T.deck, 1.01, 3.96, 0.82, K.serviceMetal);
  box(u + 0.26, w + 2.08, T.deck, 2.47, 0.92, 0.84, K.serviceMetal);
  for (const offset of [-1.24, -0.56, 0.12, 0.80]) box(u + offset - 0.48, w - 0.41, T.deck + 0.75, 0.045, 2.19, 0.047, K.trim);
  for (const [s, t] of [[-2.64, 1.7], [-1.87, 1.70], [0.2, -2.6]] as const) box(u + s, w + t, T.deck, 0.32, 0.40, 0.43, K.serviceMetal);
}

export function addWestEndTower(mesh: MeshData, grid: number, base: number, cut: Earcut): void {
  const accents = (mesh.accent ??= emptyMesh());
  addCrown(mesh, accents, grid, base, cut);
  addUpperStonework(mesh, accents, grid, base, cut);
  addInteriorAndRoof(mesh, grid, base);
}
