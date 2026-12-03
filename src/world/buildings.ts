import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, Vector3 } from "@babylonjs/core";
import earcut from "earcut";
import { CONFIG } from "../core/config";
import { buildingBase, type HeightAt } from "./buildingBase";
import { groupByChunk } from "./buildingChunks";
import type { ChunkLayer } from "./chunkManager";
import { chunkKey } from "./chunkStreamer";

export interface BuildingJson { id: string; name?: string; footprint: [number, number][]; holes?: [number, number][][]; height: number }

// Placeholder tier: every building is a plain extrusion, merged into one mesh per chunk (one draw call per loaded chunk).
// Fetches buildings.json once, hands the full list to onData, and returns a streamed layer. Null if the file is missing.
export async function loadBuildingChunks(scene: Scene, heightAt: HeightAt, onData?: (b: BuildingJson[]) => void): Promise<ChunkLayer | null> {
  let data: BuildingJson[];
  try {
    const res = await fetch("/world/buildings.json");
    if (!res.ok) throw new Error(String(res.status));
    data = await res.json();
  } catch (e) {
    console.warn("buildings.json missing, run npm run build:world", e); // missing data must never blank the screen
    return null;
  }
  onData?.(data);
  const groups = groupByChunk(data);
  const mat = new StandardMaterial("buildings", scene);
  mat.diffuseColor = new Color3(0.62, 0.32, 0.25);
  const meshes = new Map<string, Mesh>();
  return {
    name: "buildings",
    load: (cx, cz) => {
      const k = chunkKey(cx, cz);
      const list = groups.get(k);
      if (!list || meshes.has(k)) return;
      const parts = list.map((b) => {
        const shape = b.footprint.map(([x, z]) => new Vector3(x, 0, z));
        const baseY = buildingBase(b.footprint, heightAt).baseY;
        const m = MeshBuilder.ExtrudePolygon(b.id, { shape, holes: b.holes?.map((h) => h.map(([x, z]) => new Vector3(x, 0, z))), depth: b.height + CONFIG.terrain.buildingSkirt }, scene, earcut); // walls reach below the base so slopes show no gap
        m.position.y = baseY + b.height; // extrudes downward from y=0, so the roof lands at baseY + height
        return m;
      });
      const merged = Mesh.MergeMeshes(parts, true, true) as Mesh;
      merged.name = `buildings_${cx}_${cz}`;
      merged.material = mat;
      merged.checkCollisions = true;
      meshes.set(k, merged);
    },
    unload: (cx, cz) => {
      const k = chunkKey(cx, cz);
      meshes.get(k)?.dispose(); // geometry only, the shared material stays
      meshes.delete(k);
    },
  };
}
