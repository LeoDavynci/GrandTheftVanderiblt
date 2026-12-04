import { Color3, Mesh, Scene, StandardMaterial, VertexData } from "@babylonjs/core";
import earcut from "earcut";
import { CONFIG } from "../core/config";
import { buildingBase, type HeightAt } from "./buildingBase";
import { groupByChunk } from "./buildingChunks";
import { addFlatRoof, addGableRoof, addWalls, emptyMesh, planGable, signedArea, type MeshData } from "./buildingGeometry";
import { addChimney, addClockTower, addColonnade, addDomeOnDrum, addMechanical, addParapet, addPlinthAndBands } from "./buildingParts";
import { addBellTower, addEntranceStair, addGothicTower, addMansard, addPorch } from "./buildingParts2";
import { addEntranceCanopy, addEntranceDoor, addLoadingDock, addSteeple } from "./buildingParts3";
import type { Massing } from "../../shared/buildingSpecs";
import { addMassing } from "./buildingMassing";
import type { ChunkLayer } from "./chunkManager";
import { chunkKey } from "./chunkStreamer";
import { FacadeMaterials, facadeId, facadeKey, type FacadeKey } from "./facade";

export interface BuildingJson { id: string; name?: string; footprint: [number, number][]; holes?: [number, number][][]; height: number }
interface SpecJson { id: string; family?: string; wall: string; trim: string; roof: string; floorHeight: number; parts?: string[]; massing?: Massing }

const F = CONFIG.facade;
const K = CONFIG.landmarkParts;
const K2 = CONFIG.landmarkParts2;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

async function fetchSpecs(): Promise<Map<string, SpecJson>> {
  try {
    const res = await fetch("/world/building-specs.json");
    if (!res.ok) throw new Error(String(res.status));
    return new Map((await res.json() as SpecJson[]).map((x) => [x.id, x]));
  } catch {
    return new Map(); // no specs yet: every building falls back to red brick with a flat roof
  }
}

interface Heights { baseY: number; topY: number; eaveY: number; floorH: number; gable: boolean }

// Landmark-style parts, driven by the spec's part ids. They share the roof mesh (vertex colored), so they cost no draw calls.
function addParts(m: MeshData, b: BuildingJson, parts: readonly string[], h: Heights, family?: string): void {
  const has = (p: string) => parts.includes(p);
  const obb = planGable(b.footprint);
  if (has("P05") || has("P06")) addPlinthAndBands(m, b.footprint, h.baseY, h.eaveY, h.floorH, K.stone, has("P05"), has("P06"));
  if (!obb) return;
  if (!h.gable) {
    if (has("P04")) addParapet(m, b.footprint, h.eaveY, K.stone);
    if (has("P21") && obb.rectangularity > 0.6) addMansard(m, obb, h.eaveY, K.slate, K.white);
    if (has("P23")) addGothicTower(m, obb, h.eaveY, K.brick, K.stone, K2.dark, K.slate);
    if (has("P20")) addClockTower(m, obb, h.eaveY, b.height, K.brick, K.stone, K.white, K.slate);
    if (has("P13")) addDomeOnDrum(m, obb, h.eaveY, K.stone, K.copper);
    if (has("P30") && !has("P20")) addMechanical(m, b.footprint, obb, Math.abs(signedArea(b.footprint)), h.eaveY, b.id, K.mechGray);
  } else {
    if (has("P34")) addChimney(m, obb, h.topY, K.brick);
    if (has("P03") && obb.rectangularity > 0.6) addPorch(m, obb, h.baseY, h.eaveY - h.baseY, K.white, K.slate);
    if (has("P22")) addBellTower(m, obb, h.eaveY, K2.tan, K2.dark, K.stone, K.copper);
  }
  let sill = 0;
  if (has("P01") && !has("P03") && obb.rectangularity > 0.6) sill = addEntranceStair(m, obb, h.baseY, has("P05") ? K.plinthH : 0.8, K.stone) * K2.stair.rise;
  if (has("P03")) sill = K2.porch.deckH;
  if (has("P36")) addSteeple(m, obb, h.gable ? h.topY : h.eaveY);
  if (obb.rectangularity > 0.6) {
    addEntranceDoor(m, obb, family, h.baseY, sill, h.eaveY - h.baseY, b.id);
    if (has("P32")) addEntranceCanopy(m, obb, h.baseY, sill, h.eaveY);
    if (has("P33")) addLoadingDock(m, obb, h.baseY, h.eaveY, b.id);
  }
  if ((has("P10") || has("P11")) && obb.rectangularity > 0.6) addColonnade(m, obb, h.baseY, b.height, K.white, K.stone, has("P11"));
}

function toMesh(name: string, d: MeshData, scene: Scene): Mesh {
  const m = new Mesh(name, scene);
  const v = new VertexData();
  v.positions = d.positions; v.normals = d.normals; v.uvs = d.uvs; v.indices = d.indices;
  if (d.colors.length) v.colors = d.colors;
  v.applyToMesh(m);
  m.checkCollisions = true;
  return m;
}

// One mesh per chunk per facade kind, plus one roof mesh. Walls carry a tiled window texture, roofs use vertex colors.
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
  const specs = await fetchSpecs();
  const facades = new FacadeMaterials(scene);
  const roofMat = new StandardMaterial("roofs", scene);
  roofMat.specularColor = new Color3(0, 0, 0);
  const meshes = new Map<string, Mesh[]>();
  return {
    name: "buildings",
    load: (cx, cz) => {
      const k = chunkKey(cx, cz);
      const list = groups.get(k);
      if (!list || meshes.has(k)) return;
      const walls = new Map<string, { key: FacadeKey; data: MeshData }>();
      const roofs = emptyMesh();
      for (const b of list) {
        const spec = specs.get(b.id);
        const key = facadeKey(spec?.wall ?? "brick_red", spec?.trim ?? "limestone", spec?.family);
        const id = facadeId(key);
        let w = walls.get(id);
        if (!w) walls.set(id, (w = { key, data: emptyMesh() }));
        const baseY = buildingBase(b.footprint, heightAt).baseY;
        if (spec?.massing) { // photo-fit building: its own boxes replace the extruded footprint
          addMassing(w.data, roofs, spec.massing, baseY, spec.floorHeight, earcut, heightAt);
          continue;
        }
        const topY = baseY + b.height;
        const plan = spec && spec.roof !== "flat" ? planGable(b.footprint) : null;
        const ridge = plan ? Math.min(F.ridgeFrac * 2 * plan.halfAcross, F.ridgeMax) : 0;
        const gable = plan !== null && plan.rectangularity >= F.gableMinRect && !spec?.parts?.includes("P21") && b.height > ridge + F.ridgeMinHeight && !b.holes?.length;
        const eaveY = gable ? topY - ridge : topY;
        const floors = Math.max(1, Math.round((eaveY - baseY) / (spec?.floorHeight ?? F.floorHeight)));
        const floorH = clamp((eaveY - baseY) / floors, F.minFloor, F.maxFloor);
        addWalls(w.data, b.footprint, baseY - CONFIG.terrain.buildingSkirt, eaveY, F.bayWidth, floorH); // walls reach below the base so slopes show no gap
        b.holes?.forEach((h) => addWalls(w.data, h, baseY - CONFIG.terrain.buildingSkirt, eaveY, F.bayWidth, floorH, true));
        if (gable && plan) addGableRoof(roofs, plan, eaveY, ridge, F.roofSlate);
        else addFlatRoof(roofs, b.footprint, b.holes ?? [], eaveY, F.roofFlat, earcut);
        addParts(roofs, b, spec?.parts ?? [], { baseY, topY, eaveY, floorH, gable }, spec?.family);
      }
      const made: Mesh[] = [];
      for (const [id, w] of walls) {
        const m = toMesh(`buildings_${cx}_${cz}_${id}`, w.data, scene);
        m.material = facades.get(w.key);
        made.push(m);
      }
      const r = toMesh(`buildings_${cx}_${cz}_roof`, roofs, scene);
      r.material = roofMat;
      made.push(r);
      meshes.set(k, made);
    },
    unload: (cx, cz) => {
      const k = chunkKey(cx, cz);
      meshes.get(k)?.forEach((m) => m.dispose()); // geometry only, shared materials stay
      meshes.delete(k);
    },
  };
}
