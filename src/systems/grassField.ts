import type { Mesh, Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { collectTufts, buildPolyGrid, inPolyGrid, type GrassCfg, type Tuft } from "../props/grassMath";
import { writeMatrix } from "../props/instanceLod";
import { buildSegIndex, clearance, type PathLike, type Pt } from "../props/streetProps";
import { buildGrassMeshes } from "../world/grassMeshes";

const G = CONFIG.grass;
type HeightAt = (x: number, z: number) => number;
const FLOWER_RGB: readonly (readonly [number, number, number])[] = [[0, 0, 0], [1, 1, 1], [1, 0.85, 0.15], [0.62, 0.32, 0.85]];

// Thin-instanced grass tufts and wildflowers in a ring around the player, rebuilt from a world-grid hash as the player moves.
// Two draw calls (tufts, flowers). Wind is a vertex shader plugin, so no per-frame matrix work.
export class GrassField implements System {
  private meshes: ReturnType<typeof buildGrassMeshes>;
  private gm = new Float32Array(16 * G.maxTufts); private gc = new Float32Array(4 * G.maxTufts);
  private fm = new Float32Array(16 * G.maxFlowers); private fc = new Float32Array(4 * G.maxFlowers);
  private t = 0;
  private last: { x: number; z: number } | null = null;
  lastRebuildMs = 0;

  constructor(
    scene: Scene, private heightAt: HeightAt, private player: () => { x: number; z: number },
    private allowed: (x: number, z: number) => boolean,
  ) {
    this.meshes = buildGrassMeshes(scene);
    ([[this.meshes.grass, this.gm, this.gc], [this.meshes.flowers, this.fm, this.fc]] as const).forEach(([m, mat, col]) => {
      m.thinInstanceSetBuffer("matrix", mat, 16, false);
      m.thinInstanceSetBuffer("color", col, 4, false);
      m.thinInstanceCount = 0;
    });
  }

  update(dt: number): void {
    this.t += Math.min(dt, 0.1);
    this.meshes.setTime(this.t);
    const p = this.player();
    if (this.last && Math.hypot(p.x - this.last.x, p.z - this.last.z) < G.rebuildDist) return;
    this.last = { x: p.x, z: p.z };
    const t0 = performance.now();
    const r = collectTufts(p.x, p.z, G as GrassCfg, this.allowed);
    this.fill(this.meshes.grass, this.gm, this.gc, r.grass);
    this.fill(this.meshes.flowers, this.fm, this.fc, r.flowers);
    this.lastRebuildMs = performance.now() - t0;
  }

  private fill(m: Mesh, mat: Float32Array, col: Float32Array, list: readonly Tuft[]): void {
    list.forEach((t, i) => {
      const flower = t.kind > 0;
      writeMatrix(mat, i, t.x, this.heightAt(t.x, t.z), t.z, 0, t.w, t.h, t.w); // yaw 0 so wind bends in world axes
      const [r, g, b] = flower ? FLOWER_RGB[t.kind]! : [0.8 + 0.4 * t.t, 0.85 + 0.3 * t.t, 0.8 + 0.3 * t.t];
      col.set([r, g, b, 1], i * 4);
    });
    m.thinInstanceCount = list.length;
    m.thinInstanceBufferUpdated("matrix");
    m.thinInstanceBufferUpdated("color");
  }

  dispose(): void { this.meshes.grass.dispose(); this.meshes.flowers.dispose(); }
}

/** Grass grows everywhere except on roads and walks (with a margin), inside plazas, and inside building footprints. */
export async function loadGrassField(scene: Scene, heightAt: HeightAt, player: () => { x: number; z: number }): Promise<GrassField | null> {
  let paths: (PathLike & { area?: boolean })[], buildings: { footprint: Pt[] }[];
  try {
    const [pr, br] = await Promise.all([fetch("/world/paths.json"), fetch("/world/buildings.json")]);
    if (!pr.ok || !br.ok) throw new Error("missing world data");
    paths = await pr.json(); buildings = await br.json();
  } catch {
    return null; // optional data, no grass without it
  }
  const idx = buildSegIndex(paths.filter((p) => !p.area).map((p) => ({ points: p.points, half: p.width / 2 })));
  const polys = buildPolyGrid([...buildings.map((b) => b.footprint), ...paths.filter((p) => p.area && p.kind !== "lawn").map((p) => p.points)]);
  const allowed = (x: number, z: number): boolean => clearance(idx, x, z) > G.pathMargin && !inPolyGrid(polys, x, z);
  return new GrassField(scene, heightAt, player, allowed);
}
