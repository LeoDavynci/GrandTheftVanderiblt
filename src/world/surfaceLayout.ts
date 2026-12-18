import ClipperLib from "clipper-lib";
import { CHUNK_SIZE } from "../../shared/world";
import { CONFIG } from "../core/config";
import { chunkKey } from "./chunkStreamer";
import { inArea, type GroundArea } from "./groundCover";
import { buildSegIndex, clearance } from "../props/streetProps";
import { bufferPolyline, type Pt } from "./pathsGeometry";

const { Clipper, ClipType, PolyType, PolyFillType, PolyTree, JS } = ClipperLib;
const scale = 1000; // Integer millimetres keep shared edges coincident.
const edge = CONFIG.paths.grassEdge;
const bevel = CONFIG.paths.bevel;
const layoutPad = 2 * (bevel + edge.width);
const priority = ["road", "steps", "brick", "sidewalk", "plaza", "water", "rock", "gravel", "sand", "mulch", "dirt", "turf"];

export function indexSurfaces(paths: readonly { kind: string; points: Pt[]; holes?: Pt[][]; width: number; area?: boolean; brick?: boolean }[], ground: GroundArea[], padding = layoutPad) {
  const chunks = new Map<string, GroundArea[]>();
  function put(a: GroundArea) {
    const outer = a.rings[0];
    if (!outer || outer.length < 3) return;
    const xs = outer.map(p => p[0]), zs = outer.map(p => p[1]);
    for (let i = Math.floor((Math.min(...xs) - padding) / CHUNK_SIZE); i <= Math.floor((Math.max(...xs) + padding) / CHUNK_SIZE); i++)
      for (let j = Math.floor((Math.min(...zs) - padding) / CHUNK_SIZE); j <= Math.floor((Math.max(...zs) + padding) / CHUNK_SIZE); j++) {
        const key = chunkKey(i, j);
        if (!chunks.has(key)) chunks.set(key, []);
        chunks.get(key)!.push(a);
      }
  }
  for (const p of paths) {
    if (p.kind === "lawn") continue; // The terrain already supplies the lawn.
    const kind = p.brick ? "brick" : p.kind;
    if (p.area) put({ kind, rings: p.holes ? [p.points, ...p.holes] : [p.points] });
    else {
      const r = bufferPolyline(p.points, p.width, CONFIG.paths.maxMitre);
      if (r) put({ kind, rings: [[...r.left, ...r.right.reverse()]] });
    }
  }
  ground.forEach(put);
  return chunks;
}

export function surfaceClearance(chunks: ReadonlyMap<string, GroundArea[]>, reach: number) {
  const edges = new Map<string, ReturnType<typeof buildSegIndex>>();
  return (x: number, z: number): number => {
    const key = chunkKey(Math.floor(x / CHUNK_SIZE), Math.floor(z / CHUNK_SIZE));
    const areas = chunks.get(key);
    if (!areas) return Infinity;
    if (areas.some(area => inArea(x, z, area))) return 0;
    let index = edges.get(key);
    if (!index) {
      index = buildSegIndex(areas.flatMap(area => area.rings.map(ring => ({
        points: [...ring, ring[0]!], half: 0,
      }))), reach);
      edges.set(key, index);
    }
    // Include the possible reach of a bevel beyond the original footprint.
    return clearance(index, x, z) - layoutPad;
  };
}

function ring(points: Pt[], hole = false) {
  const path = points.map(([x,z]) => ({ X: Math.round(x * scale), Y: Math.round(z * scale) }));
  return Clipper.Orientation(path) === hole ? path.reverse() : path;
}

function clip(subject: ClipperLib.Paths, mask: ClipperLib.Paths, op: ClipperLib.ClipType) {
  const c = new Clipper(), tree = new PolyTree();
  c.StrictlySimple = true;
  c.AddPaths(subject, PolyType.ptSubject, true);
  c.AddPaths(mask, PolyType.ptClip, true);
  c.Execute(op, tree, PolyFillType.pftNonZero, PolyFillType.pftNonZero);
  return tree;
}

function offset(paths: ClipperLib.Paths, metres: number) {
  const tool = new ClipperLib.ClipperOffset();
  tool.AddPaths(paths, ClipperLib.JoinType.jtSquare, ClipperLib.EndType.etClosedPolygon);
  const out: ClipperLib.Paths = [];
  tool.Execute(out, metres * scale);
  return out;
}

export function surfaceLayout(areas: GroundArea[], cx: number, cz: number) {
  const x = cx * CHUNK_SIZE, z = cz * CHUNK_SIZE;
  const box = (pad: number) => [ring([[x-pad,z-pad],[x+CHUNK_SIZE+pad,z-pad],[x+CHUNK_SIZE+pad,z+CHUNK_SIZE+pad],[x-pad,z+CHUNK_SIZE+pad]])];
  // Limit the length of diagonals earcut can draw across winding, narrow strips.
  const tiles: ClipperLib.Paths[] = [[], []];
  const size = CONFIG.paths.surfaceTile;
  for (let i = 0; i < CHUNK_SIZE; i += size)
    for (let j = 0; j < CHUNK_SIZE; j += size) {
      const a = x+i, b = z+j;
      tiles[((i+j)/size)%2]!.push(ring([[a,b],[a+size,b],[a+size,b+size],[a,b+size]]));
    }
  const padded = box(layoutPad);
  const occupied: ClipperLib.Paths = [];
  const result: GroundArea[] = [];
  const boundaries = new Map<string, Pt[][]>();
  function emit(kind: string, paths: ClipperLib.Paths) {
    for (const bounds of tiles) {
      const tree = clip(paths, bounds, ClipType.ctIntersection);
      for (const p of JS.PolyTreeToExPolygons(tree)) {
        result.push({ kind, rings: [p.outer, ...p.holes].map(r => r.map(({X,Y}): Pt => [X/scale,Y/scale])) });
      }
    }
  }
  for (const kind of priority) {
    const raw = areas.filter(a => a.kind === kind).flatMap(a => a.rings.map((r,i) => ring(r, i > 0)));
    if (!raw.length) continue;
    let merged = Clipper.PolyTreeToPaths(clip(raw, padded, ClipType.ctIntersection));
    if (kind === "sidewalk" || kind === "brick") {
      // Close sharp inside corners before clipping against the road.
      merged = offset(offset(merged, bevel), -bevel);
    }
    const visible = Clipper.PolyTreeToPaths(clip(merged, occupied, ClipType.ctDifference));
    emit(kind, visible);
    occupied.push(...visible);
    boundaries.set(kind, visible.map(r => [...r, r[0]!].map(({ X, Y }): Pt => [X / scale, Y / scale])));
  }
  // Expand the combined outline so internal joins and chunk cuts never get grass.
  const outline = Clipper.PolyTreeToPaths(clip(occupied, [], ClipType.ctUnion));
  const expanded = offset(outline, edge.width);
  emit("edge", Clipper.PolyTreeToPaths(clip(expanded, outline, ClipType.ctDifference)));
  return { result, boundaries };
}
