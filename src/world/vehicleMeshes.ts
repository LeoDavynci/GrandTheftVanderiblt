import { Mesh, type Scene, type StandardMaterial, VertexData } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { vertexColorMaterial } from "../player/avatar";

const T = CONFIG.traffic;
type RGB = readonly [number, number, number];
type V = readonly [number, number, number];
type Paint = RGB | ((i: number, j: number) => RGB);
const COLORS: Record<"scooter" | "bike", RGB> = { scooter: [0.1, 0.7, 0.45], bike: [0.85, 0.3, 0.15] };
const TIRE: RGB = [0.08, 0.08, 0.09], RIM: RGB = [0.75, 0.75, 0.78], METAL: RGB = [0.3, 0.3, 0.33], DARK: RGB = [0.1, 0.1, 0.12];
const LAMP: RGB = [1, 0.96, 0.75], TAIL: RGB = [0.8, 0.08, 0.06];

const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a: V, b: V, t: number): V => add(a, sub(b, a), t);
const shift = (p: V, dx: number): V => [p[0] + dx, p[1], p[2]];
const center = (r: readonly V[]): V => { let s: V = [0, 0, 0]; for (const p of r) s = add(s, p); return [s[0] / r.length, s[1] / r.length, s[2] / r.length]; };
// Newell normal: which way a closed ring winds.
const winding = (r: readonly V[]): V => { let n: V = [0, 0, 0]; r.forEach((p, i) => { n = add(n, cross(p, r[(i + 1) % r.length]!)); }); return n; };
const deg = Math.PI / 180;

/** Flat-shaded vertex-colored triangles built straight into one mesh, so each vehicle part is one draw call. */
class Geo {
  private pos: number[] = [];
  private nrm: number[] = [];
  private col: number[] = [];

  get triangles(): number { return this.pos.length / 9; }

  /** Babylon's front face has normal (a - b) x (c - b). Zero-area slivers from collapsed rings are dropped. */
  tri(a: V, b: V, c: V, rgb: RGB): void {
    const n = cross(sub(a, b), sub(c, b)), l = Math.hypot(n[0], n[1], n[2]);
    if (l < 1e-10) return;
    for (const p of [a, b, c]) { this.pos.push(p[0], p[1], p[2]); this.nrm.push(n[0] / l, n[1] / l, n[2] / l); this.col.push(rgb[0], rgb[1], rgb[2], 1); }
  }

  /** Skins closed cross-section rings in order; strip j of segment i gets paint(i, j), caps get paint(-1, -1). */
  loft(rings: readonly (readonly V[])[], paint: Paint, o: { loop?: boolean; caps?: boolean } = {}): void {
    const pick = typeof paint === "function" ? paint : () => paint;
    const n = rings.length, m = rings[0]!.length, cs = rings.map(center);
    for (let i = 0; i < (o.loop ? n : n - 1); i++) {
      const A = rings[i]!, B = rings[(i + 1) % n]!;
      const flip = dot(winding(A), sub(cs[(i + 1) % n]!, cs[i]!)) > 0; // a ring wound counterclockwise about the path would face inward
      for (let j = 0; j < m; j++) {
        const a = A[j]!, b = A[(j + 1) % m]!, c = B[(j + 1) % m]!, d = B[j]!, rgb = pick(i, j);
        if (flip) { this.tri(a, c, b, rgb); this.tri(a, d, c, rgb); } else { this.tri(a, b, c, rgb); this.tri(a, c, d, rgb); }
      }
    }
    if (o.caps) { this.cap(rings[0]!, sub(cs[0]!, cs[1]!), pick(-1, -1)); this.cap(rings[n - 1]!, sub(cs[n - 1]!, cs[n - 2]!), pick(-1, -1)); }
  }

  /** Fan over a convex ring, facing along out. */
  private cap(r: readonly V[], out: V, rgb: RGB): void {
    for (let k = 1; k < r.length - 1; k++) {
      const a = r[0]!, b = r[k]!, c = r[k + 1]!;
      if (dot(cross(sub(a, b), sub(c, b)), out) < 0) this.tri(a, c, b, rgb); else this.tri(a, b, c, rgb);
    }
  }

  /** Solid of revolution about the x axis through at; profile is a closed loop of (radius, x offset). */
  lathe(at: V, profile: readonly (readonly [number, number])[], segs: number, paint: RGB | ((j: number) => RGB)): void {
    const rings = Array.from({ length: segs }, (_, i) => {
      const a = (i / segs) * Math.PI * 2;
      return profile.map(([r, x]): V => [at[0] + x, at[1] + r * Math.cos(a), at[2] + r * Math.sin(a)]);
    });
    this.loft(rings, typeof paint === "function" ? (_i, j) => paint(j) : paint, { loop: true });
  }

  rod(a: V, b: V, r: number, rgb: RGB, sides = 6, caps = false): void {
    const d = unit(sub(b, a)), u = unit(cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = cross(d, u);
    const ring = (c: V) => Array.from({ length: sides }, (_, k) => add(add(c, u, r * Math.cos((k / sides) * Math.PI * 2)), v, r * Math.sin((k / sides) * Math.PI * 2)));
    this.loft([ring(a), ring(b)], rgb, { caps });
  }

  box(c: V, w: number, h: number, d: number, rgb: RGB): void {
    const ring = (z: number): V[] => [[c[0] - w / 2, c[1] - h / 2, z], [c[0] + w / 2, c[1] - h / 2, z], [c[0] + w / 2, c[1] + h / 2, z], [c[0] - w / 2, c[1] + h / 2, z]];
    this.loft([ring(c[2] - d / 2), ring(c[2] + d / 2)], rgb, { caps: true });
  }

  /** Curved strip (fender) around a hub on the x axis; angle 0 is straight up, positive leans toward +z. */
  arc(hub: V, r: number, from: number, to: number, segs: number, halfW: number, thick: number, rgb: RGB): void {
    const rings = Array.from({ length: segs + 1 }, (_, k) => {
      const a = (from + ((to - from) * k) / segs) * deg, e: V = [0, Math.cos(a), Math.sin(a)], p = add(hub, e, r);
      return [add(shift(p, -halfW), e, -thick / 2), add(shift(p, halfW), e, -thick / 2), add(shift(p, halfW), e, thick / 2), add(shift(p, -halfW), e, thick / 2)];
    });
    this.loft(rings, rgb, { caps: true });
  }

  toMesh(name: string, scene: Scene, mat: StandardMaterial): Mesh {
    const m = new Mesh(name, scene), data = new VertexData();
    data.positions = this.pos; data.normals = this.nrm; data.colors = this.col;
    data.indices = Array.from({ length: this.pos.length / 3 }, (_, i) => i);
    data.applyToMesh(m);
    m.material = mat;
    m.isPickable = false;
    m.checkCollisions = false;
    m.isVisible = false; // only the instances draw
    return m;
  }
}

/** Outer half of a round tire as (radius, x) points; the 6 edges between them are rubber, callers close the loop with the rim. */
const RUBBER_EDGES = 6;
const tireArc = (r: number, tube: number): [number, number][] =>
  Array.from({ length: 7 }, (_, k): [number, number] => { const a = (-90 + k * 30) * deg; return [r - tube + tube * Math.cos(a), tube * Math.sin(a)]; });
const tirePaint = (j: number): RGB => (j < RUBBER_EDGES ? TIRE : RIM);

/** The turning parts of a bike: cranks centered on the bottom bracket (right pedal up), and one pedal centered on its top face. */
export function buildCrankMeshes(scene: Scene, mat: StandardMaterial): { crank: Mesh; pedal: Mesh } {
  const M = CONFIG.rideModel.bike, c = new Geo(), p = new Geo();
  for (const s of [1, -1]) c.rod([s * 0.075, 0, 0], [s * 0.085, s * M.crankR, 0], 0.012, METAL, 4);
  p.box([0, -0.01, 0], 0.09, 0.02, 0.06, DARK);
  return { crank: c.toMesh("bikeCrank", scene, mat), pedal: p.toMesh("bikePedal", scene, mat) };
}

export function buildRideMeshes(scene: Scene, kind: "scooter" | "bike", mat: StandardMaterial): { frame: Mesh; wheel: Mesh } {
  const col = COLORS[kind], f = new Geo(), w = new Geo();
  if (kind === "bike") bike(f, w, col); else scooter(f, w, col);
  return { frame: f.toMesh(kind + "Frame", scene, mat), wheel: w.toMesh(kind + "Wheel", scene, mat) };
}

function bike(f: Geo, w: Geo, col: RGB): void {
  const M = CONFIG.rideModel.bike, R = M.wheelR;
  const hubF: V = [0, R, M.frontZ], hubR: V = [0, R, M.rearZ], bb: V = [0, 0.3, -0.05];
  const steer: V = [0, M.barY - 0.1, M.barZ - 0.04], axis = (t: number) => mix(hubF, steer, t);
  const head0 = axis(0.55), head1 = axis(0.88), seat: V = [0, M.seatY - 0.03, M.seatZ], st = mix(bb, seat, 0.82);
  // Diamond frame, rear triangle on both sides, fork blades converging on the crown.
  f.rod(bb, st, 0.022, col); f.rod(st, head1, 0.02, col); f.rod(bb, head0, 0.025, col); f.rod(head0, head1, 0.03, col, 8);
  for (const s of [-1, 1]) {
    f.rod(shift(bb, s * 0.035), shift(hubR, s * 0.06), 0.012, col);
    f.rod(shift(st, s * 0.015), shift(hubR, s * 0.06), 0.011, col);
    f.rod(shift(hubF, s * 0.05), shift(axis(0.5), s * 0.03), 0.014, METAL);
  }
  f.rod(shift(axis(0.5), -0.045), shift(axis(0.5), 0.045), 0.018, METAL, 6, true); // fork crown
  f.rod(st, seat, 0.013, METAL); // seatpost
  f.rod(head1, [0, M.barY, M.barZ], 0.016, METAL); // stem
  // Swept-back city bars with grips.
  const y = M.barY, z = M.barZ;
  const bar: V[] = [[-0.29, y, z - 0.05], [-0.2, y + 0.008, z - 0.02], [-0.08, y, z], [0.08, y, z], [0.2, y + 0.008, z - 0.02], [0.29, y, z - 0.05]];
  for (let i = 0; i < bar.length - 1; i++) f.rod(bar[i]!, bar[i + 1]!, 0.012, METAL, 5);
  f.rod(bar[0]!, mix(bar[0]!, bar[1]!, 0.95), 0.019, DARK, 6, true);
  f.rod(bar[5]!, mix(bar[5]!, bar[4]!, 0.95), 0.019, DARK, 6, true);
  // Saddle: narrow nose, wide back.
  const sad: [number, number, number, number][] = [[0.13, 0.022, 0.016, -0.01], [0.07, 0.035, 0.022, 0], [0, 0.06, 0.028, 0.005], [-0.07, 0.085, 0.032, 0.008], [-0.1, 0.075, 0.026, 0.006]];
  f.loft(sad.map(([dz, rx, ry, dy]) => Array.from({ length: 6 }, (_, k): V => [rx * Math.cos((k / 6) * Math.PI * 2), M.seatY + dy + ry * Math.sin((k / 6) * Math.PI * 2), M.seatZ + dz])), DARK, { caps: true });
  // Drivetrain on the right (+x): chainring, chain runs, cranks and pedals.
  const ring: [number, number][] = [[0.1, -0.005], [0.1, 0.005], [0.02, 0.005], [0.02, -0.005]];
  f.lathe(shift(bb, 0.06), ring, 10, METAL);
  for (const s of [1, -1]) f.rod([0.06, bb[1] + s * 0.1, bb[2]], [0.06, hubR[1] + s * 0.04, hubR[2]], 0.005, DARK, 4);
  f.arc(hubF, R + 0.035, -35, 75, 6, 0.03, 0.008, col);
  f.arc(hubR, R + 0.035, -115, 25, 7, 0.03, 0.008, col);
  f.box([0, R + (R + 0.04) * Math.cos(60 * deg), M.rearZ - (R + 0.04) * Math.sin(60 * deg)], 0.05, 0.03, 0.015, TAIL); // reflector
  // Wheel: rubber torus, silver rim band, hub and laced spokes.
  w.lathe([0, 0, 0], [...tireArc(R, 0.022), [R - 0.045, 0.012], [R - 0.045, -0.012]], 12, tirePaint);
  w.rod([-0.04, 0, 0], [0.04, 0, 0], 0.02, RIM, 6, true);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2, s = k % 2 ? 1 : -1;
    w.rod([s * 0.03, 0.02 * Math.cos(a), 0.02 * Math.sin(a)], [0, (R - 0.045) * Math.cos(a + 0.25), (R - 0.045) * Math.sin(a + 0.25)], 0.004, RIM, 3);
  }
}

function scooter(f: Geo, w: Geo, col: RGB): void {
  const M = CONFIG.rideModel.scooter, R = M.wheelR;
  const hubF: V = [0, R, M.frontZ], hubR: V = [0, R, M.rearZ], top: V = [0, M.barY, M.barZ], axis = (t: number) => mix(hubF, top, t);
  // Deck: rounded slab with dark grip tape on top.
  const deck = ([z, hw]: readonly [number, number]): V[] => {
    const t = M.deckY + 0.02, b = M.deckY - 0.025, mid = M.deckY;
    return [[-hw, t, z], [hw, t, z], [hw + 0.012, mid, z], [hw, b, z], [-hw, b, z], [-hw - 0.012, mid, z]];
  };
  const deckZ: [number, number][] = [[0.37, 0.05], [0.31, 0.075], [-0.3, 0.075], [-0.37, 0.055]];
  f.loft(deckZ.map(deck), (_i, j) => (j === 0 ? DARK : col), { caps: true });
  f.rod([0, M.deckY, 0.3], axis(0.17), 0.03, col, 6, true); // neck up to the steering tube
  f.rod(axis(0.16), axis(0.5), 0.027, col, 8);
  f.rod(axis(0.49), axis(0.54), 0.033, DARK, 8, true); // folding clamp
  f.rod(axis(0.5), top, 0.019, METAL, 8);
  for (const s of [-1, 1]) f.rod(shift(hubF, s * 0.03), shift(axis(0.17), s * 0.028), 0.012, METAL);
  f.rod(shift(axis(0.17), -0.04), shift(axis(0.17), 0.04), 0.016, METAL, 6, true);
  // T bar, grips, a brake lever and a round headlight on the stem.
  f.rod([-0.26, M.barY, M.barZ], [0.26, M.barY, M.barZ], 0.013, METAL);
  for (const s of [-1, 1]) f.rod([s * 0.17, M.barY, M.barZ], [s * 0.27, M.barY, M.barZ], 0.02, DARK, 6, true);
  f.rod([0.13, M.barY, M.barZ + 0.01], [0.22, M.barY - 0.01, M.barZ + 0.06], 0.006, METAL, 4);
  const lamp = add(axis(0.78), [0, 0, 0.02]);
  f.rod(lamp, add(lamp, [0, 0, 0.05]), 0.035, col, 8, true);
  f.rod(add(lamp, [0, 0, 0.05]), add(lamp, [0, 0, 0.056]), 0.028, LAMP, 8, true);
  // Fenders, the rear one doubling as the foot brake, with a tail light.
  f.arc(hubF, R + 0.025, -20, 75, 5, 0.03, 0.008, col);
  f.arc(hubR, R + 0.025, -100, 55, 7, 0.045, 0.01, col);
  f.box([0, R + 0.025, M.rearZ - R - 0.03], 0.05, 0.025, 0.012, TAIL);
  // Wheel: fat rubber tire around a solid hub disc.
  w.lathe([0, 0, 0], [...tireArc(R, 0.022), [R - 0.05, 0.014], [0, 0.014], [0, -0.014], [R - 0.05, -0.014]], 14, tirePaint);
}

function buildCarGeo(g: Geo, color: RGB, withWheels: boolean): void {
  const A = T.axle, R = 0.34;
  const GLASS: RGB = [0.12, 0.17, 0.22], TRIM: RGB = [0.16, 0.16, 0.18], UNDER: RGB = [0.06, 0.06, 0.07], CHROME: RGB = [0.72, 0.72, 0.76];
  type Keys = readonly (readonly [number, number])[];
  const at = (k: Keys, z: number): number => {
    if (z >= k[0]![0]) return k[0]![1];
    for (let i = 1; i < k.length; i++) if (z >= k[i]![0]) { const [z0, v0] = k[i - 1]!, [z1, v1] = k[i]!; return v1 + ((v0 - v1) * (z - z1)) / (z0 - z1); }
    return k[k.length - 1]![1];
  };
  // Side profile, front (+z) to back: low nose, sloped hood, raked windshield, roof, fastback rear window, short trunk.
  const BASE: Keys = [[2.15, 0.4], [2.0, 0.27], [-2.0, 0.27], [-2.15, 0.42]];
  const BELT: Keys = [[2.15, 0.6], [2.05, 0.78], [-2.05, 0.82], [-2.15, 0.68]];
  const SHOULDER: Keys = [[2.15, 0.74], [2.05, 0.84], [0.75, 0.98], [-1.6, 1.0], [-2.05, 1.0], [-2.15, 0.92]];
  const ROOF: Keys = [[2.15, 0.74], [2.05, 0.84], [0.75, 0.98], [-0.05, 1.46], [-1.0, 1.44], [-1.6, 1.0], [-2.05, 1.0], [-2.15, 0.92]];
  const HW: Keys = [[2.15, 0.84], [2.0, 0.925], [-2.0, 0.925], [-2.15, 0.86]];
  const HWS: Keys = [[2.15, 0.74], [2.0, 0.86], [-2.0, 0.86], [-2.15, 0.78]];
  const HWR: Keys = [[2.15, 0.74], [2.0, 0.86], [0.75, 0.86], [-0.05, 0.68], [-1.0, 0.68], [-1.6, 0.86], [-2.0, 0.86], [-2.15, 0.78]];
  const ARCH = 0.44, archH = 0.48, pillar = [-0.55, -0.42] as const;
  const zs = new Set<number>([...ROOF, ...HW, ...BASE, ...BELT].map(([z]) => z));
  for (const c of [A, -A]) for (let k = 0; k <= 6; k++) zs.add(+(c + ARCH * Math.cos((k * Math.PI) / 6)).toFixed(4));
  pillar.forEach((z) => zs.add(z));
  const zl = [...zs].sort((a, b) => b - a);
  const bottom = (z: number) => {
    let y = at(BASE, z);
    for (const c of [A, -A]) { const d = Math.abs(z - c) / ARCH; if (d < 1) y = Math.max(y, at(BASE, z) + archH * Math.sqrt(1 - d * d)); }
    return y;
  };
  const rings = zl.map((z): V[] => {
    const yb = bottom(z), hb = at(HW, z) - 0.07, hw = at(HW, z), belt = at(BELT, z), ys = at(SHOULDER, z), yr = at(ROOF, z), hs = at(HWS, z), hr = at(HWR, z);
    return [[-hb, yb, z], [hb, yb, z], [hw, belt, z], [hs, ys, z], [hr, yr, z], [-hr, yr, z], [-hs, ys, z], [-hw, belt, z]];
  });
  // Strips: 0 underside, 1 and 7 lower sides, 2 and 6 shoulders, 3 and 5 side windows, 4 hood, roof and trunk.
  g.loft(rings, (i, j) => {
    if (i < 0) return color;
    const z = (zl[i]! + zl[i + 1]!) / 2;
    if (j === 0) return UNDER;
    if (j === 3 || j === 5) return z < 0.75 && z > -1.0 && !(z > pillar[0] && z < pillar[1]) ? GLASS : color;
    if (j === 4) return (z < 0.75 && z > -0.05) || (z < -1.0 && z > -1.6) ? GLASS : color;
    return color;
  }, { caps: true });
  // Bumpers, grille, lights, a blank plate and mirrors.
  g.box([0, 0.36, 2.1], 1.76, 0.14, 0.16, TRIM);
  g.box([0, 0.42, -2.1], 1.76, 0.16, 0.16, TRIM);
  g.box([0, 0.52, 2.13], 0.8, 0.12, 0.06, UNDER);
  g.box([0, 0.62, -2.14], 0.34, 0.12, 0.04, CHROME);
  for (const s of [-1, 1]) {
    g.box([s * 0.58, 0.67, 2.13], 0.36, 0.09, 0.06, LAMP);
    g.box([s * 0.6, 0.84, -2.13], 0.38, 0.1, 0.06, TAIL);
    g.box([s * 0.87, 1.0, 0.62], 0.06, 0.04, 0.06, TRIM);
    g.box([s * 0.93, 1.02, 0.6], 0.08, 0.1, 0.16, color);
  }
  if (!withWheels) return;
  const tire: [number, number][] = [[0.2, -0.12], [0.29, -0.125], [R, -0.08], [R, 0.08], [0.29, 0.125], [0.2, 0.12]];
  for (const s of [-1, 1]) for (const z of [-A, A]) {
    g.lathe([s * 0.79, R, z], tire, 14, TIRE);
    g.rod([s * 0.86, R, z], [s * 0.92, R, z], 0.19, CHROME, 10, true);
  }
}

/** Local +z is forward, origin on the road under the middle of the car. */
export function buildCarMesh(scene: Scene, color: RGB): Mesh {
  const g = new Geo();
  buildCarGeo(g, color, true);
  return g.toMesh("carMesh", scene, vertexColorMaterial(scene, "car"));
}

/** Car chassis without wheels so wheels can steer and spin independently while the body pitches and rolls. */
export function buildCarBodyMesh(scene: Scene, color: RGB, mat: StandardMaterial): Mesh {
  const g = new Geo();
  buildCarGeo(g, color, false);
  return g.toMesh("carBody", scene, mat);
}

/** Single car wheel centered on its axle with the hubcap facing +x (left wheels turn PI around y). */
export function buildCarWheelMesh(scene: Scene, mat: StandardMaterial): Mesh {
  const g = new Geo(), R = 0.34, CHROME: RGB = [0.72, 0.72, 0.76];
  const tire: [number, number][] = [[0.2, -0.12], [0.29, -0.125], [R, -0.08], [R, 0.08], [0.29, 0.125], [0.2, 0.12]];
  g.lathe([0, 0, 0], tire, 14, TIRE);
  g.rod([0.07, 0, 0], [0.13, 0, 0], 0.19, CHROME, 10, true);
  return g.toMesh("carWheel", scene, mat);
}
