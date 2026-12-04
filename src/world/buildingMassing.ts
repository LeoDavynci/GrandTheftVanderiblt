// Photo-fit massing: turns a spec's volumes into walls, roofs and a tower. Pure math plus mesh writes, no Babylon.
import { CONFIG } from "../core/config";
import type { Massing, Slab, Stair, Volume } from "../../shared/buildingSpecs";
import { addFlatRoof, addWalls, tri, vert, type Earcut, type GablePlan, type MeshData, type Pt, type V } from "./buildingGeometry";
import { addArcWall, addEntranceStair, addPortal } from "./buildingParts2";
import { addBand, addBox, addClockTower, addCylinder, addParapet, addPlinthAndBands } from "./buildingParts";

const F = CONFIG.facade;
const K = CONFIG.landmarkParts;
const M = CONFIG.massing;
const RAD = Math.PI / 180;

/** Grid point to local x,z. u runs along the grid bearing, w runs 90 degrees clockwise from it. */
export function gridPoint(grid: number, u: number, w: number): Pt {
  const s = Math.sin(grid * RAD), c = Math.cos(grid * RAD);
  return [u * s + w * c, u * c - w * s];
}

export function volumeRing(grid: number, v: Volume): Pt[] {
  return [gridPoint(grid, v.u[0], v.w[0]), gridPoint(grid, v.u[1], v.w[0]), gridPoint(grid, v.u[1], v.w[1]), gridPoint(grid, v.u[0], v.w[1])];
}

export function volumePlan(grid: number, v: Volume): GablePlan {
  const alongU = v.ridgeAlong === "u";
  const [cx, cz] = gridPoint(grid, (v.u[0] + v.u[1]) / 2, (v.w[0] + v.w[1]) / 2);
  const [ax, az] = alongU ? gridPoint(grid, 1, 0) : gridPoint(grid, 0, 1);
  const du = (v.u[1] - v.u[0]) / 2, dw = (v.w[1] - v.w[0]) / 2;
  return { cx, cz, ax, az, half: alongU ? du : dw, halfAcross: alongU ? dw : du, rectangularity: 1 };
}

/** Hipped roof over a gable plan: four slopes, ridge shortened by the half width at both ends (45 degree hips). */
export function addHipRoof(m: MeshData, p: GablePlan, eaveY: number, ridgeH: number, rgba: readonly number[], overhang = 0.3): void {
  const px = -p.az, pz = p.ax;
  const L = p.half + overhang, W = p.halfAcross + overhang, R = Math.max(0, L - W);
  const pt = (s: number, t: number, y: number, len = L): V => [p.cx + p.ax * len * s + px * W * t, y, p.cz + p.az * len * s + pz * W * t];
  const ry = eaveY + ridgeH;
  const face = (pts: V[]): void => {
    const [a, b, c] = pts as [V, V, V];
    const u: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v: V = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n: V = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1;
    n = [n[0] / l, n[1] / l, n[2] / l];
    if (n[1] < 0) n = [-n[0], -n[1], -n[2]];
    const ids = pts.map((q) => vert(m, q, n, [0, 0], rgba));
    for (let i = 1; i + 1 < ids.length; i++) tri(m, ids[0]!, ids[i]!, ids[i + 1]!, n);
  };
  for (const t of [-1, 1]) face([pt(-1, t, eaveY), pt(1, t, eaveY), pt(1, 0, ry, R), pt(-1, 0, ry, R)]);
  for (const s of [-1, 1]) face([pt(s, -1, eaveY), pt(s, 1, eaveY), pt(s, 0, ry, R)]);
}

/** Panel breakpoints along a slope of length `len`: n equal panels, each ending in a rib of width `rib`. Returns [start, ribStart, end] per panel. */
export function seamPanels(len: number, spacing: number, rib: number): [number, number, number][] {
  const n = Math.max(1, Math.round(len / spacing)), step = len / n;
  return Array.from({ length: n }, (_, i): [number, number, number] => [i * step, (i + 1) * step - rib, (i + 1) * step]);
}

/** Gable roof with standing seam ribs and brick gable ends under a stone coping (ridge along the plan axis). */
export function addSeamGableRoof(m: MeshData, p: GablePlan, eaveY: number, ridgeH: number, rgba: readonly number[]): void {
  const G = M.gable, px = -p.az, pz = p.ax, L = p.half + G.endOver, W = p.halfAcross + G.sideOver, ry = eaveY + ridgeH;
  const pt = (s: number, t: number, y: number, w = W): V => [p.cx + p.ax * s + px * w * t, y, p.cz + p.az * s + pz * w * t];
  const dark = [rgba[0]! * G.ribDark, rgba[1]! * G.ribDark, rgba[2]! * G.ribDark, 1];
  const l = Math.hypot(ridgeH, W);
  for (const t of [-1, 1]) {
    const n: V = [(px * ridgeH * t) / l, W / l, (pz * ridgeH * t) / l];
    const quad = (s0: number, s1: number, c: readonly number[]): void => {
      const a = vert(m, pt(s0, t, eaveY), n, [0, 0], c), b = vert(m, pt(s1, t, eaveY), n, [0, 0], c);
      const e = vert(m, pt(s1, 0, ry), n, [0, 0], c), d = vert(m, pt(s0, 0, ry), n, [0, 0], c);
      tri(m, a, b, e, n); tri(m, a, e, d, n);
    };
    for (const [a, r, b] of seamPanels(2 * L, G.seam, G.rib)) { quad(-L + a, -L + r, rgba); quad(-L + r, -L + b, dark); }
  }
  for (const s of [-1, 1]) { // stone coping triangle just inside, brick triangle in front of it
    const n: V = [p.ax * s, 0, p.az * s];
    const end = (len: number, w: number, h: number, c: readonly number[]): void => {
      const a = vert(m, pt(s * len, -1, eaveY, w), n, [0, 0], c), b = vert(m, pt(s * len, 1, eaveY, w), n, [0, 0], c), e = vert(m, pt(s * len, 0, eaveY + h, 0), n, [0, 0], c);
      tri(m, a, b, e, n);
    };
    end(L - 0.02, W + G.coping, ridgeH + G.coping * 2, M.tones.stone);
    end(L, W, ridgeH, M.gableBrick);
  }
}

/** Half disc outline (straight edge at u, bulging toward +u), counterclockwise in grid space. */
export function plazaRing(grid: number, p: { u: number; w: number; radius: number }): Pt[] {
  const n = M.plazaSegs;
  return Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return gridPoint(grid, p.u + p.radius * Math.cos(a), p.w + p.radius * Math.sin(a)); });
}

const S = CONFIG.landmarkParts2.stair;

/** Scroll newels and iron rails for a stair, as slabs. Mirrors addEntranceStair: landing then treads, cheek walls every second step. */
export function stairTrim(st: Stair, riseTotal: number): Slab[] {
  const n = Math.max(1, Math.round(Math.min(riseTotal, S.maxRise) / S.rise)), top = n * S.rise;
  const w = Math.min(S.maxWidth, Math.max(S.minWidth, st.width)), sgn = st.flip ? -1 : 1;
  const rect = (d0: number, d1: number, o0: number, o1: number): Pick<Slab, "u" | "w"> => {
    const d: [number, number] = sgn > 0 ? [d0, d1] : [-d1, -d0];
    return st.axis === "w" ? { u: [st.u + o0, st.u + o1], w: [st.w + d[0], st.w + d[1]] } : { u: [st.u + d[0], st.u + d[1]], w: [st.w + o0, st.w + o1] };
  };
  const out: Slab[] = [], reach = S.landing + (n - 1) * S.tread;
  for (const side of [-1, 1]) {
    const o = side * (w / 2 + S.cheekW / 2), h = M.newel / 2;
    out.push({ ...rect(reach - M.newel, reach, o - h, o + h), h: M.newelH, tone: "stone" });
    const rail = (d0: number, d1: number, y: number): void => { out.push({ ...rect(d0, d1, o - M.railW / 2, o + M.railW / 2), y0: y + S.cheekTop, h: M.railH, tone: "iron" }); };
    rail(0, S.landing, top);
    for (let i = 1; i < n; i += 2) { const d = S.landing + (i - 1) * S.tread; rail(d, Math.min(d + 2 * S.tread, reach + S.tread), top - i * S.rise); }
  }
  return out;
}

/** Vertical extent of a ground slab: bottom dips 0.3 m under the lower of base and terrain, top clears the higher of the two by h (never buried). */
export function slabSpan(baseY: number, ground: number, h: number): { bottom: number; top: number } {
  return { bottom: Math.min(baseY, ground) - 0.3, top: Math.max(baseY, ground) + h };
}

/** Stair base height: the building base, or the terrain at st.follow (patio or plaza) when that is higher, plus st.lift. */
export function stairBase(grid: number, st: Stair, baseY: number, groundAt: (x: number, z: number) => number): number {
  const g = st.follow ? groundAt(...gridPoint(grid, st.follow[0], st.follow[1])) : baseY;
  return Math.max(baseY, g) + (st.lift ?? 0);
}

export function addMassing(walls: MeshData, roofs: MeshData, mass: Massing, baseY: number, floorHeight: number, earcut: Earcut, groundAt: (x: number, z: number) => number = () => baseY): void {
  for (const v of mass.volumes) {
    const ring = volumeRing(mass.grid, v);
    const eaveY = baseY + v.eave;
    const floors = Math.max(1, Math.round(v.eave / floorHeight));
    const floorH = v.eave / floors;
    addWalls(walls, ring, baseY - CONFIG.terrain.buildingSkirt, eaveY, mass.bayWidth ?? F.bayWidth, floorH);
    addBand(roofs, ring, baseY - 0.3, baseY + (mass.baseH ?? M.baseH), K.bandOut * 1.6, M.baseStone); // gray stone base course
    addPlinthAndBands(roofs, ring, baseY, eaveY, floorH, K.stone, false, true);
    const rc = M.tones[v.roofColor ?? "slate"];
    if (v.roof === "gable") addSeamGableRoof(roofs, volumePlan(mass.grid, v), eaveY, v.ridge ?? 4, rc);
    else if (v.roof === "hip") addHipRoof(roofs, volumePlan(mass.grid, v), eaveY, v.ridge ?? 4, rc);
    else addFlatRoof(roofs, ring, [], eaveY, v.roofColor ? rc : M.flatRoof, earcut); // Kirkland flats carry no roofColor and keep the gray
    if (v.parapet) addParapet(roofs, ring, eaveY, K.stone);
  }
  const stairs = [...(mass.stair ? [mass.stair] : []), ...(mass.stairs ?? [])];
  const slabs = [...(mass.slabs ?? [])];
  for (const st of stairs) { // front wall faces the stair front, the wall runs across it
    const sgn = st.flip ? -1 : 1, [cx, cz] = gridPoint(mass.grid, st.u, st.w);
    const [nx, nz] = st.axis === "w" ? gridPoint(mass.grid, 0, sgn) : gridPoint(mass.grid, sgn, 0), [ax, az] = st.axis === "w" ? gridPoint(mass.grid, 1, 0) : gridPoint(mass.grid, 0, 1);
    const plan: GablePlan = { cx, cz, ax, az, half: st.width * 2 /* stair width is a quarter of the wall width */, halfAcross: 0, rectangularity: 1, front: [nx, nz] };
    const rise = st.rise ?? K.plinthH;
    const cheek = st.brickCheeks ? { color: M.tones.brick, cap: M.tones.stone, capH: M.capH, over: M.capOver, top: M.cheekTop } : undefined;
    const steps = addEntranceStair(roofs, plan, stairBase(mass.grid, st, baseY, groundAt), rise, st.light ? M.tones.stone : K.stone, cheek, st.minW, st.tread);
    if (st === mass.stair && mass.portal) addPortal(roofs, plan, baseY, steps * CONFIG.landmarkParts2.stair.rise, K.stone);
    if (st.trim) slabs.push(...stairTrim(st, rise));
  }
  for (const sl of slabs) {
    const [cx, cz] = gridPoint(mass.grid, (sl.u[0] + sl.u[1]) / 2, (sl.w[0] + sl.w[1]) / 2);
    const color = sl.tone ? M.tones[sl.tone] : sl.brick ? M.tones.brick : K.stone;
    const sx = sl.w[1] - sl.w[0], sz = sl.u[1] - sl.u[0], yaw = mass.grid * RAD;
    if (sl.y0) { addBox(roofs, cx, baseY + sl.y0, cz, sx, sl.h, sz, yaw, color); continue; }
    const { bottom, top } = slabSpan(baseY, groundAt(cx, cz), sl.h);
    addBox(roofs, cx, bottom, cz, sx, top - bottom, sz, yaw, color);
    if (sl.cap) addBox(roofs, cx, top, cz, sx + 2 * M.capOver, M.capH, sz + 2 * M.capOver, yaw, sl.capTone ? M.tones[sl.capTone] : M.tones.patio);
    const ck = sl.checker; // alternating lighter paving cells just above the cap
    if (ck && sl.cap) for (let i = 0; i < ck.nu; i++) for (let j = 0; j < ck.nw; j++) {
      if ((i + j) % 2) continue;
      const du = (sl.u[1] - sl.u[0]) / ck.nu, dw = (sl.w[1] - sl.w[0]) / ck.nw;
      const [qx, qz] = gridPoint(mass.grid, sl.u[0] + (i + 0.5) * du, sl.w[0] + (j + 0.5) * dw);
      addBox(roofs, qx, top + M.capH, qz, dw, M.checkerH, du, yaw, M.tones[ck.tone]);
    }
  }
  const U = M.umbrella;
  for (const um of mass.umbrellas ?? []) { // teal pole and cap on the patio slab
    const [cx, cz] = gridPoint(mass.grid, um.u, um.w), y = baseY + (mass.umbrellaY ?? 0.4);
    addCylinder(roofs, cx, y, cz, U.poleR, U.poleH, 6, M.tones.iron);
    addCylinder(roofs, cx, y + U.poleH, cz, U.capR, U.capH, 12, M.tones.stone); // round canopy on the pole
  }
  if (mass.arc) {
    const [cx, cz] = gridPoint(mass.grid, mass.arc.u, mass.arc.w), [nx, nz] = gridPoint(mass.grid, mass.arc.flip ? -1 : 1, 0);
    if (mass.arc.fill) { // dark green planting bed inside the wall, a little below its cap
      const r = mass.arc.radius - M.arcWallInset, dp = mass.arc.depth ?? 1, sg = mass.arc.flip ? -1 : 1, y = groundAt(cx, cz) + M.arcFillY;
      const ring = Array.from({ length: M.plazaSegs + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / M.plazaSegs; return gridPoint(mass.grid, mass.arc!.u + sg * r * dp * Math.cos(a), mass.arc!.w + r * Math.sin(a)); });
      addFlatRoof(roofs, sg > 0 ? ring : ring.reverse(), [], y, M.planting, earcut);
    }
    addArcWall(roofs, cx, cz, nx, nz, mass.arc.radius, groundAt, mass.arc.brick ? M.tones.brick : K.stone, mass.arc.capped ? { height: M.arcHeight, cap: M.tones.stone, capH: M.capH, over: M.capOver } : undefined, mass.arc.depth);
  }
  if (mass.plaza) { // flat half disc of brick paving, straight edge on the plaza's u line
    const [cx, cz] = gridPoint(mass.grid, mass.plaza.u, mass.plaza.w);
    const y = groundAt(cx, cz) + M.plazaLift, pz = mass.plaza;
    if (pz.border) addFlatRoof(roofs, plazaRing(mass.grid, { ...pz, radius: pz.radius + pz.border }), [], y - 0.01, M.tones.paving, earcut); // tan paving under the red disc
    addFlatRoof(roofs, plazaRing(mass.grid, pz), [], y, M.tones.plaza, earcut);
  }
  const t = mass.tower;
  if (t) {
    const [cx, cz] = gridPoint(mass.grid, t.u, t.w);
    const s = Math.sin(mass.grid * RAD), c = Math.cos(mass.grid * RAD);
    addClockTower(roofs, { cx, cz, ax: s, az: c, half: 0, halfAcross: 0, rectangularity: 1 }, baseY, t.top, M.towerBrick, K.stone, K.white, K.slate, true);
  }
}
