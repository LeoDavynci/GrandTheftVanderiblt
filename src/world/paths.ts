import { speckleTexture } from "./groundTextures";
import { Color3, Mesh, type Scene, StandardMaterial, VertexData } from "@babylonjs/core";
import { CARMICHAEL_PROMENADE_END, CARMICHAEL_PROMENADE_SIDEWALK } from "../../shared/carmichaelFit";
import { KISSAM_GRID } from "../../shared/kissamFrontFit";
import { CHUNK_SIZE } from "../../shared/world";
import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../core/config";
import type { ChunkLayer } from "./chunkManager";
import { chunkKey } from "./chunkStreamer";
import { appendMesh, bufferPolyline, clipPolygonToChunk, clipPolylineToChunks, polygonMesh, ribbonMesh, type MeshData, type Pt } from "./pathsGeometry";
import { crossSection, findCrossings, roadMarkings, styledStrip, zebraMesh, type RoadRef, type Strip } from "./pathsStyle";

export interface PathJson { id: string; kind: string; width: number; points: Pt[]; area?: true }
type HeightAt = (x: number, z: number) => number;

const C = CONFIG.paths;
const S = CONFIG.pathStyle;

interface Item { kind: string; width: number; points: Pt[]; area: boolean }

export function fittedTerracePaths(path: PathJson): PathJson[] {
  if (path.points.length < 2) return [path];
  const at = (u: number, w: number): Pt => gridPoint(59, u, w);
  if (path.id === "way/766471510" && path.kind === "sidewalk" && path.points.length === 4) {
    // On Alumni Lawn this footway connects through the raised terrace's two side stairs.
    const [north, bend, , south] = path.points;
    return [
      { ...path, id: path.id + "#north", points: [north!, bend!, at(-68.9, -18.2), at(-66.85, -13.45)] },
      { ...path, id: path.id + "#south", points: [at(-69.1, 10), at(-70, 15), south!] },
    ];
  }
  if (path.id === "way/766471505" && path.kind === "sidewalk" && path.points.length === 3) {
    return [{ ...path, points: [at(-72.8, -1.4), ...path.points.slice(1)] }];
  }
  // Rand’s fitted service court supplies the surface for its short loading spur.
  if (path.id === "way/1120485797" && path.kind === "road") return [];
  const kissam = (u: number, w: number): Pt => gridPoint(KISSAM_GRID, u, w);
  switch (path.id) {
    // End the mapped Kissam walk strokes at the fitted paving so they do not cut across the stairs or beds.
    case "way/351759892":
      return [
        { ...path, id: path.id + "#campus", points: path.points.slice(0, 2) },
        { ...path, id: path.id + "#moore", points: path.points.slice(6) },
      ];
    case "way/351759893":
      return [{ ...path, points: path.points.slice(3) }];
    case "way/1050096511":
      return [{ ...path, points: [...path.points.slice(0, 11), kissam(146.1, -49.58)] }];
    case "way/1050096512":
      return [];
    case "way/1050096514":
      return [{ ...path, points: [...path.points.slice(0, 7), kissam(108.26, -44.64)] }];
    // End the other fitted approaches at their aprons.
    case "way/1120485749":
      // Carmichael's fitted site supplies the paved greenway up to West End.
      return path.kind === "road" && path.points.length === 4
        ? [{ ...path, points: [path.points[0]!, CARMICHAEL_PROMENADE_END] }] : [path];
    case "way/1456064658":
      // The continuous entrance paving spans the center of the sidewalk junction.
      return path.kind === "sidewalk" && path.points.length === 3
        ? [{ ...path, points: [path.points[0]!, CARMICHAEL_PROMENADE_SIDEWALK] }] : [path];
    // The existing Carmichael plaza loop is unit paving through the forecourt.
    case "way/722828011":
      return path.kind === "road" ? [{ ...path, kind: "plaza" }] : [path];
    case "way/711248725":
      return path.points.length === 8 ? [{ ...path, points: [...path.points.slice(0, 6), at(-30.64, -11.28)] }] : [path];
    case "way/722827989":
      return [{ ...path, points: [path.points[0]!, at(-31.08, 14.64)] }];
    case "way/722827990":
      return path.points.length === 6 ? [{ ...path, points: [...path.points.slice(0, 5), at(-36.04, -18.11)] }] : [path];
    case "way/722827991":
      return [{ ...path, points: [at(-43.60, 23.68), path.points.at(-1)!] }];
    default:
      return [path];
  }
}

// Clips every way into per-chunk items once at load (about 1500 ways, cheap).
function indexByChunk(data: PathJson[]): Map<string, Item[]> {
  const map = new Map<string, Item[]>();
  const put = (cx: number, cz: number, it: Item) => { const k = chunkKey(cx, cz); (map.get(k) ?? map.set(k, []).get(k)!).push(it); };
  for (const p of data) {
    if (p.area) {
      const xs = p.points.map((q) => q[0]), zs = p.points.map((q) => q[1]);
      for (let cx = Math.floor(Math.min(...xs) / CHUNK_SIZE); cx <= Math.floor(Math.max(...xs) / CHUNK_SIZE); cx++)
        for (let cz = Math.floor(Math.min(...zs) / CHUNK_SIZE); cz <= Math.floor(Math.max(...zs) / CHUNK_SIZE); cz++) {
          const ring = clipPolygonToChunk(p.points, cx, cz, CHUNK_SIZE);
          if (ring.length) put(cx, cz, { kind: p.kind, width: 0, points: ring, area: true });
        }
    } else for (const s of clipPolylineToChunks(p.points, CHUNK_SIZE)) put(s.cx, s.cz, { kind: p.kind, width: p.width, points: s.points, area: false });
  }
  return map;
}

// One mesh per chunk with per-vertex colors (one draw call per chunk). Curbs run along road edges.
// shortcut: flat y offsets, curbs are raised flat strips with no vertical face; heightAt drapes on terrain.
function buildChunkMesh(scene: Scene, items: Item[], cx: number, cz: number, mat: StandardMaterial, heightAt?: HeightAt): Mesh | null {
  const d: MeshData = { positions: [], indices: [] };
  const colors: number[] = [];
  const add = (kind: string, m: MeshData) => {
    const [r, g, b] = C.colors[kind] ?? [1, 0, 1];
    for (let i = 0; i < m.positions.length / 3; i++) colors.push(r, g, b, 1);
    appendMesh(d, m);
  };
  const addColors = (m: MeshData, c: number[]) => { appendMesh(d, m); for (const v of c) colors.push(v); };
  const flat = (m: MeshData, [r, g, b]: readonly [number, number, number]) => { for (let i = 0; i < m.positions.length / 3; i++) colors.push(r, g, b, 1); appendMesh(d, m); };
  const strip = (p: Item, y: number, s: Strip): boolean => {
    const st = styledStrip(p.points, p.width, C.maxMitre, s, C.colors[p.kind] ?? [1, 0, 1], y, heightAt);
    if (st) addColors(st.mesh, st.colors);
    return !!st;
  };
  const roads: RoadRef[] = [];
  const foot: Pt[][] = [];
  for (const p of items) {
    const y = C.heights[p.kind as keyof typeof C.heights] ?? 0;
    if (p.area) { add(p.kind, polygonMesh(p.points, y, heightAt)); continue; }
    const r = bufferPolyline(p.points, p.width, C.maxMitre);
    if (!r) continue;
    const base = { jointHalf: 0, jointMul: 1, joint: 0, step: 0, tint: 0 };
    let done = false;
    if (p.kind === "road") {
      const R = S.road;
      roads.push({ points: p.points, width: p.width });
      done = strip(p, y, { ...base, step: R.step, tint: R.tint, cols: crossSection(p.width, R.edgeInset, R.edgeMul, p.width >= S.marks.centerMinWidth ? R.wornHalf : 0, R.wornMul) });
    } else if (p.kind === "sidewalk") {
      const W = S.sidewalk;
      foot.push(p.points);
      done = strip(p, y, { ...base, joint: W.joint, jointHalf: W.jointHalf, jointMul: W.jointMul, tint: W.tint, cols: crossSection(p.width, W.edgeInset, W.edgeMul) });
    } else if (p.kind === "steps") {
      const T = S.steps;
      done = strip(p, y, { ...base, joint: T.joint, jointHalf: T.jointHalf, jointMul: T.jointMul, cols: [{ t: -1, mul: 1 }, { t: 1, mul: 1 }] });
    }
    if (!done) add(p.kind, ribbonMesh(r, y, heightAt));
    if (p.kind === "road") for (const edge of [r.left, r.right]) {
      const c = bufferPolyline(edge, C.curbWidth, C.maxMitre);
      if (c) add("curb", ribbonMesh(c, C.heights.curb, heightAt));
    }
  }
  // Markings and crosswalks (flat quads above the road layer, same mesh).
  const cross = findCrossings(foot, roads, S.cross);
  for (const c of cross) flat(zebraMesh(c, S.zebra, S.crosswalkY, heightAt), S.white);
  for (const road of roads) {
    const m = roadMarkings(road, roads, cross, S.marks);
    for (const [pieces, col] of [[m.white, S.white], [m.yellow, S.yellow]] as const)
      for (const seg of pieces) { const b = bufferPolyline(seg, S.lineWidth, C.maxMitre); if (b) flat(ribbonMesh(b, S.markY, heightAt), col); }
  }
  if (!d.indices.length) return null;
  const mesh = new Mesh(`paths_${cx}_${cz}`, scene);
  const vd = new VertexData();
  vd.positions = d.positions;
  vd.indices = d.indices;
  vd.colors = colors;
  vd.uvs = [];
  for (let i = 0; i < d.positions.length; i += 3) vd.uvs.push(d.positions[i]! / CONFIG.ground.speckleTile, d.positions[i + 2]! / CONFIG.ground.speckleTile);
  vd.normals = [];
  VertexData.ComputeNormals(d.positions, d.indices, vd.normals);
  vd.applyToMesh(mesh);
  mesh.material = mat;
  mesh.checkCollisions = false;
  mesh.isPickable = false;
  return mesh;
}

export async function loadPathChunks(scene: Scene, heightAt?: HeightAt): Promise<ChunkLayer | null> {
  let byChunk: Map<string, Item[]>;
  try {
    const res = await fetch("/world/paths.json");
    if (!res.ok) throw new Error(String(res.status));
    byChunk = indexByChunk(((await res.json()) as PathJson[]).flatMap(fittedTerracePaths));
  } catch (e) {
    console.warn("paths.json missing, run npx tsx tools/build/paths.ts", e); // missing data must never blank the screen
    return null;
  }
  const mat = new StandardMaterial("paths", scene);
  mat.diffuseTexture = speckleTexture(scene);
  mat.diffuseColor = Color3.White();
  mat.specularColor = Color3.Black();
  // Polygon offset so the thin layers (3 to 16 cm above terrain) win the depth test at distance. One material, so one value (the highest layer's).
  mat.zOffset = -1;
  mat.zOffsetUnits = -Math.max(1, Math.round(Math.max(...Object.values(C.heights)) * 100));
  mat.backFaceCulling = false; // winding differs per strip direction, flat surfaces so both sides are fine
  const meshes = new Map<string, Mesh>();
  return {
    name: "paths",
    load: (cx, cz) => {
      const k = chunkKey(cx, cz), items = byChunk.get(k);
      if (!items || meshes.has(k)) return;
      const m = buildChunkMesh(scene, items, cx, cz, mat, heightAt);
      if (m) meshes.set(k, m);
    },
    unload: (cx, cz) => {
      const k = chunkKey(cx, cz);
      meshes.get(k)?.dispose();
      meshes.delete(k);
    },
  };
}
