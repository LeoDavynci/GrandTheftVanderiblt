// Pure geometry for the 21st Avenue pedestrian bridge: deck, arched truss, brick pillars, railings, supports, and the
// terrain fix under it. No Babylon imports. Axes: +x east, +y up, +z north. Heights are world meters.
import { CONFIG } from "../core/config";
import { emptyMesh, tri, vert, type MeshData, type V } from "./buildingGeometry";
import { addBox } from "./buildingParts";

const B = CONFIG.footbridge;
type HeightAt = (x: number, z: number) => number;
type Rgba = readonly number[];

/** Height of the arched top chord above the deck at fraction t (0..1) of the truss span. */
export const archHeight = (t: number, rise = B.arch.rise, spring = B.arch.spring): number =>
  spring + rise * Math.sin(Math.PI * Math.min(1, Math.max(0, t)));

/** Deck height at fraction t between two stations, a straight grade. */
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/**
 * Terrain under the deck: inside the corridor, the height is lowered (never raised) to the straight line between the
 * two probe heights either side, so the deck the lidar caught as a ridge is not a hump across the road.
 */
export function corridorHeight(x: number, z: number, h: number, heightAt: HeightAt, c = B.flatten): number {
  const [ax, az] = c.from, [bx, bz] = c.to;
  const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
  const ux = dx / len, uz = dz / len, nx = -uz, nz = ux;
  const s = (x - ax) * ux + (z - az) * uz, d = (x - ax) * nx + (z - az) * nz;
  if (s < 0 || s > len || Math.abs(d) > c.halfWidth) return h;
  const px = ax + ux * s, pz = az + uz * s;
  const left = heightAt(px + nx * c.probe, pz + nz * c.probe), right = heightAt(px - nx * c.probe, pz - nz * c.probe);
  if (!Number.isFinite(left) || !Number.isFinite(right)) return h;
  return Math.min(h, lerp(right, left, (d + c.probe) / (2 * c.probe)));
}

/** Applies corridorHeight to the loaded height grid. The lidar DTM kept the old deck as a ridge across 21st Ave. */
export function flattenUnderFootbridge(t: { heightAt: HeightAt; adjust(x0: number, z0: number, x1: number, z1: number, fn: (x: number, z: number, h: number) => number): void }): void {
  const c = B.flatten, pad = c.halfWidth + 1;
  t.adjust(Math.min(c.from[0], c.to[0]) - pad, Math.min(c.from[1], c.to[1]) - pad, Math.max(c.from[0], c.to[0]) + pad, Math.max(c.from[1], c.to[1]) + pad,
    (x, z, h) => corridorHeight(x, z, h, (px, pz) => t.heightAt(px, pz)));
}

/** Box along a 3D segment a to b, w wide (horizontal) and h tall, centered on the segment. side is the horizontal fallback for vertical members. */
export function addBeam(m: MeshData, a: V, b: V, w: number, h: number, c: Rgba, side: [number, number] = [1, 0]): void {
  const d: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(...d);
  if (len < 1e-6) return;
  const f: V = [d[0] / len, d[1] / len, d[2] / len];
  const hl = Math.hypot(f[0], f[2]);
  const s: V = hl > 1e-3 ? [f[2] / hl, 0, -f[0] / hl] : [side[0], 0, side[1]];
  const u: V = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]]; // up-ish, perpendicular to both
  const up: V = u[1] < 0 ? [-u[0], -u[1], -u[2]] : u;
  const corner = (p: V, i: number, j: number): V => [p[0] + s[0] * i * w / 2 + up[0] * j * h / 2, p[1] + s[1] * i * w / 2 + up[1] * j * h / 2, p[2] + s[2] * i * w / 2 + up[2] * j * h / 2];
  const ring = (p: V) => [corner(p, -1, -1), corner(p, 1, -1), corner(p, 1, 1), corner(p, -1, 1)];
  const ra = ring(a), rb = ring(b);
  const normals: V[] = [[-up[0], -up[1], -up[2]], s, up, [-s[0], -s[1], -s[2]]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, n = normals[i]!;
    const q = [ra[i]!, ra[j]!, rb[j]!, rb[i]!].map((p) => vert(m, p, n, [0, 0], c));
    tri(m, q[0]!, q[1]!, q[2]!, n); tri(m, q[0]!, q[2]!, q[3]!, n);
  }
  for (const [r, n] of [[ra, [-f[0], -f[1], -f[2]]], [rb, f]] as [V[], V][]) {
    const q = r.map((p) => vert(m, p, n, [0, 0], c));
    tri(m, q[0]!, q[1]!, q[2]!, n); tri(m, q[0]!, q[2]!, q[3]!, n);
  }
}

/** Flat quad from four corners, both faces (the mesh sides are seen from inside and outside). */
function addPanel(m: MeshData, p: V[]): void { // no vertex colors, the material tints the mesh
  const e1: V = [p[1]![0] - p[0]![0], p[1]![1] - p[0]![1], p[1]![2] - p[0]![2]], e2: V = [p[3]![0] - p[0]![0], p[3]![1] - p[0]![1], p[3]![2] - p[0]![2]];
  const n: V = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
  const l = Math.hypot(...n) || 1;
  for (const sg of [1, -1]) {
    const nn: V = [sg * n[0] / l, sg * n[1] / l, sg * n[2] / l];
    const q = p.map((v) => vert(m, v, nn, [0, 0]));
    tri(m, q[0]!, q[1]!, q[2]!, nn); tri(m, q[0]!, q[2]!, q[3]!, nn);
  }
}

/** Resolved deck stations: world x, z and deck-top y. Null heights take the ground plus a small lift. */
export function deckStations(heightAt: HeightAt): V[][] {
  return B.deck.map((line) => line.map(([x, z, y]): V => [x, y ?? heightAt(x, z) + B.groundLift, z]));
}

/** Point and deck height at distance s along a polyline of stations. */
function along(line: V[], s: number): V {
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1]!, b = line[i]!, l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (s <= l || i === line.length - 1) { const t = Math.min(1, s / l); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
    s -= l;
  }
  return line[0]!;
}

const polyLength = (line: V[]): number => line.slice(1).reduce((sum, b, i) => sum + Math.hypot(b[0] - line[i]![0], b[2] - line[i]![2]), 0);

export interface FootbridgeMeshes { solid: MeshData; mesh: MeshData }

/** Every piece of the bridge. solid carries vertex colors and collides; mesh is the see-through side mesh of the truss. */
export function footbridgeMeshes(heightAt: HeightAt): FootbridgeMeshes {
  const solid = emptyMesh(), mesh = emptyMesh(), K = B.colors, w = B.width, half = w / 2;
  const lines = deckStations(heightAt);
  const [tx0, tz0] = B.truss.from, [tx1, tz1] = B.truss.to;
  const inTruss = (x: number, z: number): boolean => {
    const dx = tx1 - tx0, dz = tz1 - tz0, l2 = dx * dx + dz * dz, t = ((x - tx0) * dx + (z - tz0) * dz) / l2;
    return t > -0.02 && t < 1.02 && Math.abs((x - tx0) * dz - (z - tz0) * dx) / Math.sqrt(l2) < half + 0.5;
  };
  for (const line of lines) {
    // Deck slab: top surface on the station line.
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1]!, b = line[i]!;
      addBeam(solid, [a[0], a[1] - B.deckThick / 2, a[2]], [b[0], b[1] - B.deckThick / 2, b[2]], w, B.deckThick, K.deck);
    }
    for (const p of line) addBox(solid, p[0], p[1] - B.deckThick, p[2], B.landing, B.deckThick, B.landing, 0, K.deck); // landings close the joints
    // Railings and supports along the parts outside the truss.
    const total = polyLength(line);
    const steps = Math.max(1, Math.round(total / B.rail.post));
    const rail: [V[], V[]] = [[], []];
    for (let k = 0; k <= steps; k++) {
      const s = (total * k) / steps, p = along(line, s), q = along(line, Math.min(total, s + 0.5)), r = along(line, Math.max(0, s - 0.5));
      const dx = q[0] - r[0], dz = q[2] - r[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
      const truss = inTruss(p[0], p[2]);
      for (const [side, sg] of [[0, 1], [1, -1]] as const) {
        const x = p[0] + nx * sg * (half - 0.05), z = p[2] + nz * sg * (half - 0.05);
        if (truss) { rail[side].push([NaN, NaN, NaN]); continue; }
        rail[side].push([x, p[1] + B.rail.h, z]);
        addBeam(solid, [x, p[1], z], [x, p[1] + B.rail.h, z], B.rail.size, B.rail.size, K.steel, [nx, nz]);
      }
      const ground = heightAt(p[0], p[2]);
      if (!truss && k % Math.max(1, Math.round(B.support.every / B.rail.post)) === 0 && p[1] - B.deckThick - ground > B.support.minGap)
        addBox(solid, p[0], ground - 0.5, p[2], B.support.size, p[1] - B.deckThick - ground + 0.5, B.support.size, 0, K.steel);
    }
    for (const side of rail) for (let k = 1; k < side.length; k++) {
      const a = side[k - 1]!, b = side[k]!;
      if (Number.isNaN(a[0]) || Number.isNaN(b[0])) continue;
      addBeam(solid, a, b, B.rail.size, B.rail.size, K.steel);
      addBeam(solid, [a[0], a[1] - B.rail.h + 0.1, a[2]], b, B.rail.size * 0.6, B.rail.size * 0.6, K.steel); // X bracing
      addBeam(solid, a, [b[0], b[1] - B.rail.h + 0.1, b[2]], B.rail.size * 0.6, B.rail.size * 0.6, K.steel);
    }
  }
  // Arched truss and brick pillars over 21st Ave.
  const deckY = lines[1]![1]![1];
  const dx = tx1 - tx0, dz = tz1 - tz0, span = Math.hypot(dx, dz), ux = dx / span, uz = dz / span, nx = -uz, nz = ux;
  const A = B.arch, panels = Math.max(2, Math.round(span / A.post));
  const at = (t: number, sg: number, y: number): V => [tx0 + ux * span * t + nx * sg * half, y, tz0 + uz * span * t + nz * sg * half];
  for (const sg of [1, -1]) {
    for (let i = 0; i < panels; i++) {
      const t0 = i / panels, t1 = (i + 1) / panels;
      const top0 = at(t0, sg, deckY + archHeight(t0)), top1 = at(t1, sg, deckY + archHeight(t1));
      const bot0 = at(t0, sg, deckY), bot1 = at(t1, sg, deckY);
      addBeam(solid, top0, top1, A.chord, A.chord, K.steel); // arched top chord
      addBeam(solid, bot0, bot1, A.chord, A.chord * 1.6, K.steel); // bottom chord along the deck edge
      addBeam(solid, bot0, top0, A.postSize, A.postSize, K.steel, [ux, uz]); // post
      addBeam(solid, i < panels / 2 ? bot1 : bot0, i < panels / 2 ? top0 : top1, A.brace, A.brace, K.steel); // diagonals lean toward mid-span
      addPanel(mesh, [bot0, bot1, top1, top0]);
    }
    addBeam(solid, at(1, sg, deckY), at(1, sg, deckY + archHeight(1)), A.postSize, A.postSize, K.steel, [ux, uz]);
  }
  for (let i = 1; i < panels; i++) { // cross beams overhead where they clear walkers
    const t = i / panels, y = deckY + archHeight(t);
    if (y - deckY >= A.crossClear) addBeam(solid, at(t, 1, y), at(t, -1, y), A.postSize, A.postSize, K.steel);
  }
  const P = B.pillar;
  for (const t of [0, 1]) for (const sg of [1, -1]) { // brick pillars flank the deck at both truss ends, plain caps (no marks)
    const [x, , z] = at(t, sg, 0), px = x + nx * sg * (P.size / 2 + 0.05), pz = z + nz * sg * (P.size / 2 + 0.05);
    const g = heightAt(px, pz), yaw = Math.atan2(ux, uz);
    addBox(solid, px, g - 0.5, pz, P.size, deckY + P.top - g + 0.5, P.size, yaw, K.brick);
    addBox(solid, px, deckY + P.top, pz, P.size + P.capOver * 2, P.cap, P.size + P.capOver * 2, yaw, K.limestone);
    addBox(solid, px, deckY + P.top * 0.62, pz, P.size + P.capOver, P.cap * 0.5, P.size + P.capOver, yaw, K.limestone); // limestone band
  }
  return { solid, mesh };
}
