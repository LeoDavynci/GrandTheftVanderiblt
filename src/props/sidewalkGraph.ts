// Pure: a walkable graph over sidewalk polylines, and shortest paths on it. No Babylon imports so Vitest can run it.
export type Pt = readonly [number, number];
export interface Graph { xs: number[]; zs: number[]; adj: { to: number; w: number }[][]; cells: Map<string, number[]> }

const CELL = 8;
const cellKey = (x: number, z: number): string => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;

/** Vertices that round to the same meter are one node, consecutive vertices are linked, and nodes within `bridge` meters of each other are linked too. */
export function buildGraph(lines: readonly { points: readonly Pt[] }[], bridge: number): Graph {
  const g: Graph = { xs: [], zs: [], adj: [], cells: new Map() };
  const ids = new Map<string, number>();
  const node = (p: Pt): number => {
    const k = `${Math.round(p[0])},${Math.round(p[1])}`;
    let id = ids.get(k);
    if (id === undefined) {
      id = g.xs.length; ids.set(k, id);
      g.xs.push(p[0]); g.zs.push(p[1]); g.adj.push([]);
      const c = cellKey(p[0], p[1]); (g.cells.get(c) ?? g.cells.set(c, []).get(c)!).push(id);
    }
    return id;
  };
  const link = (a: number, b: number): void => {
    if (a === b || g.adj[a]!.some((e) => e.to === b)) return;
    const w = Math.hypot(g.xs[a]! - g.xs[b]!, g.zs[a]! - g.zs[b]!);
    g.adj[a]!.push({ to: b, w }); g.adj[b]!.push({ to: a, w });
  };
  for (const l of lines) for (let i = 1; i < l.points.length; i++) link(node(l.points[i - 1]!), node(l.points[i]!));
  for (let a = 0; a < g.xs.length; a++) for (const b of near(g, g.xs[a]!, g.zs[a]!, bridge)) link(a, b);
  return g;
}

/** Node ids within r meters of (x, z). */
function near(g: Graph, x: number, z: number, r: number): number[] {
  const out: number[] = [], n = Math.ceil(r / CELL), cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const id of g.cells.get(`${cx + i},${cz + j}`) ?? []) if (Math.hypot(g.xs[id]! - x, g.zs[id]! - z) <= r) out.push(id);
  return out;
}

/** Node ids within r meters of (x, z). */
export const nodesWithin = near;

/** The closest node within maxD of (x, z), or -1. */
export function nearestNode(g: Graph, x: number, z: number, maxD: number): number {
  let best = -1, bd = maxD;
  for (const id of near(g, x, z, maxD)) { const d = Math.hypot(g.xs[id]! - x, g.zs[id]! - z); if (d <= bd) { bd = d; best = id; } }
  return best;
}

/** A* from node a to node b as node ids including both ends, or null when they are not connected. maxNodes bounds the search. */
export function shortestPath(g: Graph, a: number, b: number, maxNodes = 4000): number[] | null {
  if (a === b) return [a];
  const dist = new Map<number, number>([[a, 0]]), prev = new Map<number, number>(), done = new Set<number>();
  const open: [number, number][] = [[Math.hypot(g.xs[a]! - g.xs[b]!, g.zs[a]! - g.zs[b]!), a]];
  while (open.length && done.size < maxNodes) {
    let k = 0;
    for (let i = 1; i < open.length; i++) if (open[i]![0] < open[k]![0]) k = i; // shortcut: linear scan open list, fine for a few thousand nodes; use a heap if paths grow
    const [, u] = open.splice(k, 1)[0]!;
    if (done.has(u)) continue;
    if (u === b) { const path = [b]; while (path[0] !== a) path.unshift(prev.get(path[0]!)!); return path; }
    done.add(u);
    for (const { to, w } of g.adj[u]!) {
      const d = dist.get(u)! + w;
      if (d < (dist.get(to) ?? Infinity)) { dist.set(to, d); prev.set(to, u); open.push([d + Math.hypot(g.xs[to]! - g.xs[b]!, g.zs[to]! - g.zs[b]!), to]); }
    }
  }
  return null;
}
