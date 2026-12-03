import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, Vector3 } from "@babylonjs/core";
import earcut from "earcut";
import { CONFIG } from "../core/config";
import { buildingBase, type HeightAt } from "./buildingBase";

export interface BuildingJson { id: string; name?: string; footprint: [number, number][]; height: number }

// Placeholder tier: every building is a plain extrusion merged into one mesh (one draw call).
// shortcut: no collision or per-building picking yet, split by chunk when streaming lands (P1-4).
export async function loadBuildings(scene: Scene, onData?: (b: BuildingJson[]) => void, heightAt?: HeightAt): Promise<Mesh | null> {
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
  const meshes = data.map((b) => {
    const shape = b.footprint.map(([x, z]) => new Vector3(x, 0, z));
    const baseY = heightAt ? buildingBase(b.footprint, heightAt).baseY : 0;
    const skirt = heightAt ? CONFIG.terrain.buildingSkirt : 0; // walls reach below the base so slopes do not show a gap
    const m = MeshBuilder.ExtrudePolygon(b.id, { shape, depth: b.height + skirt }, scene, earcut);
    m.position.y = baseY + b.height; // extrudes downward from y=0, so the roof lands at baseY + height
    return m;
  });
  const merged = Mesh.MergeMeshes(meshes, true, true) as Mesh;
  const mat = new StandardMaterial("buildings", scene);
  mat.diffuseColor = new Color3(0.62, 0.32, 0.25);
  merged.material = mat;
  merged.checkCollisions = true;
  // No scene selection octree here: Babylon only renders meshes that existed when it was built, so every mesh added
  // later (paths, instanced trees) would silently never draw. Collision cost is measured by the e2e perf script instead.
  return merged;
}
