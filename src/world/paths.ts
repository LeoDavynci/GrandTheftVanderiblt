import { speckleTexture } from "./groundTextures";
import { Color3, Mesh, type Scene, StandardMaterial, VertexData } from "@babylonjs/core";
import { CHUNK_SIZE } from "../../shared/world";
import { CONFIG } from "../core/config";
import type { ChunkLayer } from "./chunkManager";
import { chunkKey } from "./chunkStreamer";
import { appendMesh, bufferPolyline, clipPolygonToChunk, clipPolylineToChunks, polygonMesh, ribbonMesh, type MeshData, type Pt } from "./pathsGeometry";

export interface PathJson { id: string; kind: string; width: number; points: Pt[]; area?: true }
type HeightAt = (x: number, z: number) => number;

const C = CONFIG.paths;

interface Item { kind: string; width: number; points: Pt[]; area: boolean }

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
  for (const p of items) {
    const y = C.heights[p.kind as keyof typeof C.heights] ?? 0;
    if (p.area) { add(p.kind, polygonMesh(p.points, y, heightAt)); continue; }
    const r = bufferPolyline(p.points, p.width, C.maxMitre);
    if (!r) continue;
    add(p.kind, ribbonMesh(r, y, heightAt));
    if (p.kind === "road") for (const edge of [r.left, r.right]) {
      const c = bufferPolyline(edge, C.curbWidth, C.maxMitre);
      if (c) add("curb", ribbonMesh(c, C.heights.curb, heightAt));
    }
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
    byChunk = indexByChunk((await res.json()) as PathJson[]);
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
