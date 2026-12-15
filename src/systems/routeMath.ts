// Pure route math for the waypoint GPS line: a routing graph over roads, sidewalks and steps, A* with a binary heap, and
// helpers to trim the line to the player and decide when to re-route. No DOM, no Babylon, so Vitest can run it.
export type Pt = readonly [number, number];

/** One way as it comes from paths.json. Only line ways whose kind has a cost multiplier become edges. */
export interface RouteWay { kind: string; points: readonly Pt[]; area?: boolean }

/** A straight piece of way between two graph nodes. `mul` scales its length into travel cost. */
export interface RouteGraph {
  xs: number[]; zs: number[];
  /** Neighbour node ids and the travel cost to each, in parallel arrays. */
  adj: number[][]; cost: number[][];
  /** Straight pieces, for snapping a point onto the network: node ids, cost multiplier and length in meters. */
  ea: number[]; eb: number[]; emul: number[]; elen: number[];
  grid: Map<string, number[]>;
  /** Which connected piece of the network each node is in, and how many nodes each piece has, so a snap can skip stray fragments. */
  comp: Int32Array; compSize: number[];
}

const CELL = 16;
const cellOf = (v: number): number => Math.floor(v / CELL);
const cellKey = (cx: number, cz: number): string => `${cx},${cz}`;

/** Closest point to (x, z) on the segment a to b: parameter t in [0, 1] and the distance. */
export function projectOnSegment(x: number, z: number, ax: number, az: number, bx: number, bz: number): { t: number; d: number } {
  const dx = bx - ax, dz = bz - az, len2 = dx * dx + dz * dz;
  const t = len2 === 0 ? 0 : Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / len2));
  return { t, d: Math.hypot(x - (ax + t * dx), z - (az + t * dz)) };
}

interface Raw { a: number; b: number; mul: number }

/**
 * Builds the graph. Vertices that round to the same meter are one node and consecutive vertices are linked. A dead end (a node with one way)
 * that lies within joinM meters of another way is joined to it, splitting that way at the nearest point, so crossings and T junctions connect
 * even when the source data does not share a node. `kinds` gives the cost multiplier of each walkable kind (use 1 or more).
 */
export function buildRouteGraph(ways: readonly RouteWay[], kinds: Readonly<Record<string, number>>, joinM: number): RouteGraph {
  const xs: number[] = [], zs: number[] = [], ids = new Map<string, number>();
  const addNode = (x: number, z: number): number => { xs.push(x); zs.push(z); return xs.length - 1; };
  const node = (p: Pt): number => {
    const k = `${Math.round(p[0])},${Math.round(p[1])}`;
    let id = ids.get(k);
    if (id === undefined) { id = addNode(p[0], p[1]); ids.set(k, id); }
    return id;
  };
  const raw: Raw[] = [];
  for (const w of ways) {
    const mul = kinds[w.kind];
    if (mul === undefined || w.area) continue;
    for (let i = 1; i < w.points.length; i++) {
      const a = node(w.points[i - 1]!), b = node(w.points[i]!);
      if (a !== b) raw.push({ a, b, mul });
    }
  }
  // Index the raw pieces so dead ends can find a way to join.
  const rawGrid = new Map<string, number[]>();
  raw.forEach((e, i) => {
    const x0 = Math.min(xs[e.a]!, xs[e.b]!), x1 = Math.max(xs[e.a]!, xs[e.b]!), z0 = Math.min(zs[e.a]!, zs[e.b]!), z1 = Math.max(zs[e.a]!, zs[e.b]!);
    for (let cx = cellOf(x0); cx <= cellOf(x1); cx++) for (let cz = cellOf(z0); cz <= cellOf(z1); cz++) { const k = cellKey(cx, cz); (rawGrid.get(k) ?? rawGrid.set(k, []).get(k)!).push(i); }
  });
  const degree = new Map<number, number>();
  for (const e of raw) { degree.set(e.a, (degree.get(e.a) ?? 0) + 1); degree.set(e.b, (degree.get(e.b) ?? 0) + 1); }
  const splits = new Map<number, { t: number; node: number }[]>(), links: Raw[] = [];
  const dead = [...degree].filter(([, d]) => d === 1).map(([n]) => n);
  for (const n of dead) {
    const x = xs[n]!, z = zs[n]!, seen = new Set<number>();
    let best = -1, bt = 0, bd = joinM;
    const reach = Math.ceil(joinM / CELL);
    for (let cx = cellOf(x) - reach; cx <= cellOf(x) + reach; cx++) for (let cz = cellOf(z) - reach; cz <= cellOf(z) + reach; cz++) {
      for (const i of rawGrid.get(cellKey(cx, cz)) ?? []) {
        if (seen.has(i)) continue;
        seen.add(i);
        const e = raw[i]!;
        if (e.a === n || e.b === n) continue;
        const { t, d } = projectOnSegment(x, z, xs[e.a]!, zs[e.a]!, xs[e.b]!, zs[e.b]!);
        if (d < bd) { bd = d; best = i; bt = t; }
      }
    }
    if (best < 0) continue;
    const e = raw[best]!, len = Math.hypot(xs[e.b]! - xs[e.a]!, zs[e.b]! - zs[e.a]!);
    if (bt * len < 0.75) links.push({ a: n, b: e.a, mul: 1 }); // lands on an end of the piece: join that node
    else if ((1 - bt) * len < 0.75) links.push({ a: n, b: e.b, mul: 1 });
    else {
      const m = addNode(xs[e.a]! + (xs[e.b]! - xs[e.a]!) * bt, zs[e.a]! + (zs[e.b]! - zs[e.a]!) * bt);
      (splits.get(best) ?? splits.set(best, []).get(best)!).push({ t: bt, node: m });
      links.push({ a: n, b: m, mul: 1 });
    }
  }
  const g: RouteGraph = { xs, zs, adj: xs.map(() => []), cost: xs.map(() => []), ea: [], eb: [], emul: [], elen: [], grid: new Map(), comp: new Int32Array(0), compSize: [] };
  const addEdge = (a: number, b: number, mul: number): void => {
    if (a === b) return;
    const len = Math.hypot(xs[a]! - xs[b]!, zs[a]! - zs[b]!), i = g.ea.length;
    g.ea.push(a); g.eb.push(b); g.emul.push(mul); g.elen.push(len);
    g.adj[a]!.push(b); g.cost[a]!.push(len * mul); g.adj[b]!.push(a); g.cost[b]!.push(len * mul);
    const x0 = Math.min(xs[a]!, xs[b]!), x1 = Math.max(xs[a]!, xs[b]!), z0 = Math.min(zs[a]!, zs[b]!), z1 = Math.max(zs[a]!, zs[b]!);
    for (let cx = cellOf(x0); cx <= cellOf(x1); cx++) for (let cz = cellOf(z0); cz <= cellOf(z1); cz++) { const k = cellKey(cx, cz); (g.grid.get(k) ?? g.grid.set(k, []).get(k)!).push(i); }
  };
  raw.forEach((e, i) => {
    const cuts = splits.get(i);
    if (!cuts) { addEdge(e.a, e.b, e.mul); return; }
    let prev = e.a;
    for (const c of cuts.sort((p, q) => p.t - q.t)) { addEdge(prev, c.node, e.mul); prev = c.node; }
    addEdge(prev, e.b, e.mul);
  });
  for (const l of links) addEdge(l.a, l.b, l.mul);
  g.comp = new Int32Array(xs.length).fill(-1);
  for (let i = 0; i < xs.length; i++) {
    if (g.comp[i]! >= 0) continue;
    const id = g.compSize.length, stack = [i];
    let size = 0;
    g.comp[i] = id;
    while (stack.length) { const u = stack.pop()!; size++; for (const v of g.adj[u]!) if (g.comp[v]! < 0) { g.comp[v] = id; stack.push(v); } }
    g.compSize.push(size);
  }
  return g;
}

/** A point on the network: the piece it lies on, how far along it (0 to 1 from `ea` to `eb`), its position and how far the query was from it. */
export interface Snap { edge: number; t: number; x: number; z: number; d: number }

/** The closest point on any piece within maxD meters of (x, z), or null when the network is not that near. Pieces of a fragment with fewer than minNodes nodes are skipped, so a stray bit of sidewalk cannot trap a route. */
export function snapToGraph(g: RouteGraph, x: number, z: number, maxD: number, minNodes = 0): Snap | null {
  const reach = Math.ceil(maxD / CELL), seen = new Set<number>();
  let best: Snap | null = null;
  for (let cx = cellOf(x) - reach; cx <= cellOf(x) + reach; cx++) for (let cz = cellOf(z) - reach; cz <= cellOf(z) + reach; cz++) {
    for (const i of g.grid.get(cellKey(cx, cz)) ?? []) {
      if (seen.has(i)) continue;
      seen.add(i);
      const a = g.ea[i]!, b = g.eb[i]!;
      if (g.compSize[g.comp[a]!]! < minNodes) continue;
      const { t, d } = projectOnSegment(x, z, g.xs[a]!, g.zs[a]!, g.xs[b]!, g.zs[b]!);
      if (d <= maxD && (!best || d < best.d)) best = { edge: i, t, d, x: g.xs[a]! + (g.xs[b]! - g.xs[a]!) * t, z: g.zs[a]! + (g.zs[b]! - g.zs[a]!) * t };
    }
  }
  return best;
}

/** Binary min heap of (priority, value) pairs. */
class Heap {
  private keys: number[] = [];
  private vals: number[] = [];
  get size(): number { return this.keys.length; }
  push(k: number, v: number): void {
    let i = this.keys.length;
    this.keys.push(k); this.vals.push(v);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.keys[p]! <= k) break;
      this.keys[i] = this.keys[p]!; this.vals[i] = this.vals[p]!; i = p;
    }
    this.keys[i] = k; this.vals[i] = v;
  }
  pop(): number {
    const top = this.vals[0]!, k = this.keys.pop()!, v = this.vals.pop()!, n = this.keys.length;
    if (n === 0) return top;
    let i = 0;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= n) break;
      if (c + 1 < n && this.keys[c + 1]! < this.keys[c]!) c++;
      if (this.keys[c]! >= k) break;
      this.keys[i] = this.keys[c]!; this.vals[i] = this.vals[c]!; i = c;
    }
    this.keys[i] = k; this.vals[i] = v;
    return top;
  }
}

export interface RouteResult {
  /** The line from `from` to `to`, at least those two points. */
  points: Pt[];
  /** True when it follows the network; false for the straight fallback (no way near an end, or the two ends are not connected). */
  routed: boolean;
  /** Length of the line in meters. */
  length: number;
  /** Nodes the search settled, for tests and timing. */
  settled: number;
}

export const polylineLength = (pts: readonly Pt[]): number => {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]);
  return s;
};

const straight = (from: Pt, to: Pt, settled = 0): RouteResult => ({ points: [from, to], routed: false, length: Math.hypot(to[0] - from[0], to[1] - from[1]), settled });

/**
 * The cheapest way from `from` to `to` over the network. Both ends are snapped to the nearest piece within snapM (the walk between the
 * spot and the piece is a straight leg; fragments under minNodes nodes do not count). Falls back to a straight segment when an end has no way near it or the ends are not connected.
 */
export function findRoute(g: RouteGraph, from: Pt, to: Pt, snapM: number, minNodes = 0): RouteResult {
  const s = snapToGraph(g, from[0], from[1], snapM, minNodes), e = snapToGraph(g, to[0], to[1], snapM, minNodes);
  if (!s || !e) return straight(from, to);
  const n = g.xs.length, S = n, G = n + 1;
  const px = (i: number): number => (i === S ? s.x : i === G ? e.x : g.xs[i]!), pz = (i: number): number => (i === S ? s.z : i === G ? e.z : g.zs[i]!);
  // Edges from the two virtual nodes to the ends of the pieces they sit on, kept apart from the graph.
  const extra = new Map<number, [number, number][]>();
  const link = (u: number, v: number, w: number): void => { for (const [a, b] of [[u, v], [v, u]] as const) (extra.get(a) ?? extra.set(a, []).get(a)!).push([b, w]); };
  const attach = (v: number, sn: Snap, other: number, osn: Snap): void => {
    const len = g.elen[sn.edge]! * g.emul[sn.edge]!;
    link(v, g.ea[sn.edge]!, sn.t * len); link(v, g.eb[sn.edge]!, (1 - sn.t) * len);
    if (sn.edge === osn.edge && v < other) link(v, other, Math.abs(sn.t - osn.t) * len); // both on one piece: walk straight along it
  };
  attach(S, s, G, e); attach(G, e, S, s);
  const dist = new Float64Array(n + 2).fill(Infinity), prev = new Int32Array(n + 2).fill(-1), closed = new Uint8Array(n + 2);
  const h = (i: number): number => Math.hypot(px(i) - e.x, pz(i) - e.z), heap = new Heap();
  dist[S] = 0; heap.push(h(S), S);
  let settled = 0;
  const relax = (u: number, v: number, w: number): void => {
    const d = dist[u]! + w;
    if (d < dist[v]!) { dist[v] = d; prev[v] = u; heap.push(d + h(v), v); }
  };
  while (heap.size) {
    const u = heap.pop();
    if (closed[u]) continue;
    closed[u] = 1; settled++;
    if (u === G) break;
    if (u < n) { const nb = g.adj[u]!, c = g.cost[u]!; for (let i = 0; i < nb.length; i++) relax(u, nb[i]!, c[i]!); }
    for (const [v, w] of extra.get(u) ?? []) relax(u, v, w);
  }
  if (!closed[G]) return straight(from, to, settled);
  const chain: number[] = [];
  for (let v = G; v !== -1; v = prev[v]!) chain.push(v);
  chain.reverse();
  const points: Pt[] = [from];
  for (const v of chain) {
    const p: Pt = [px(v), pz(v)], last = points[points.length - 1]!;
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.05) points.push(p);
  }
  const last = points[points.length - 1]!;
  if (Math.hypot(to[0] - last[0], to[1] - last[1]) > 0.05) points.push(to);
  if (points.length < 2) points.push(to);
  return { points, routed: true, length: polylineLength(points), settled };
}

/** Where the player is on a route: the nearest piece, the closest point on it and how far off the line the player is. */
export interface RouteFix { index: number; x: number; z: number; off: number }

export function fixOnRoute(pts: readonly Pt[], x: number, z: number): RouteFix {
  let best: RouteFix = { index: 0, x: pts[0]![0], z: pts[0]![1], off: Infinity };
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!, b = pts[i]!, { t, d } = projectOnSegment(x, z, a[0], a[1], b[0], b[1]);
    if (d < best.off) best = { index: i - 1, x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, off: d };
  }
  return best;
}

/** The part of the route still ahead: starts at the fix and keeps every point after its piece. */
export const trimRoute = (pts: readonly Pt[], fix: RouteFix): Pt[] => [[fix.x, fix.z], ...pts.slice(fix.index + 1)];

/** Re-route only when the player is farther than offM from the line, and at most once per minSec. */
export const shouldReroute = (off: number, sinceSec: number, offM: number, minSec: number): boolean => off > offM && sinceSec >= minSec;
