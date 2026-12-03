import { Color3, Mesh, Scene, StandardMaterial, VertexData } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { appendMesh, bufferPolyline, polygonMesh, ribbonMesh, type MeshData, type Pt } from "./pathsGeometry";

export interface PathJson { id: string; kind: string; width: number; points: Pt[]; area?: true }
type HeightAt = (x: number, z: number) => number;

const C = CONFIG.paths;

// One merged mesh per kind (one draw call each), plus "curb" strips along road edges.
// shortcut: flat y offsets, curbs are raised flat strips with no vertical face; pass heightAt to drape on terrain.
export function buildPathMeshes(scene: Scene, data: PathJson[], heightAt?: HeightAt): Record<string, Mesh> {
  const buckets: Record<string, MeshData> = {};
  const add = (kind: string, m: MeshData) => appendMesh((buckets[kind] ??= { positions: [], indices: [] }), m);
  for (const p of data) {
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
  const meshes: Record<string, Mesh> = {};
  for (const [kind, d] of Object.entries(buckets)) {
    if (!d.indices.length) continue;
    const mesh = new Mesh(`paths_${kind}`, scene);
    const vd = new VertexData();
    vd.positions = d.positions;
    vd.indices = d.indices;
    vd.normals = [];
    VertexData.ComputeNormals(d.positions, d.indices, vd.normals);
    vd.applyToMesh(mesh);
    const mat = new StandardMaterial(`paths_${kind}`, scene);
    const [r, g, b] = C.colors[kind] ?? [1, 0, 1];
    mat.diffuseColor = new Color3(r, g, b);
    mat.specularColor = Color3.Black();
    // Polygon offset so the thin layers (3 to 16 cm above terrain) win the depth test at distance, higher layers win over lower ones.
    mat.zOffset = -1;
    mat.zOffsetUnits = -Math.max(1, Math.round((CONFIG.paths.heights as Record<string, number>)[kind]! * 100));
    mat.backFaceCulling = false; // winding differs per strip direction, flat surfaces so both sides are fine
    mesh.material = mat;
    mesh.checkCollisions = false;
    mesh.isPickable = false;
    meshes[kind] = mesh;
  }
  return meshes;
}

export async function loadPaths(scene: Scene, heightAt?: HeightAt): Promise<Record<string, Mesh> | null> {
  try {
    const res = await fetch("/world/paths.json");
    if (!res.ok) throw new Error(String(res.status));
    return buildPathMeshes(scene, (await res.json()) as PathJson[], heightAt);
  } catch (e) {
    console.warn("paths.json missing, run npm run build:paths", e); // missing data must never blank the screen
    return null;
  }
}
