import { Color3, Matrix, Mesh, MeshBuilder, type Scene, StandardMaterial } from "@babylonjs/core";
import { inPlayZone } from "../../shared/playZone";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import { type SaveData, writeSave } from "../core/save";
import { roadTest } from "../props/roadSurface";
import type { Road } from "../props/roadMath";
import { treeHitsBuilding } from "../props/treeClearance";
import { pickSquirrelSpots, type SquirrelSpot } from "../props/goldenSquirrels";

const G = CONFIG.goldenSquirrels;

/** Squirrel-shaped gold: a body, a head, a tail and ears, merged into one mesh. Local +z is the way it faces. */
function buildMesh(scene: Scene): Mesh {
  const part = (m: Mesh, x: number, y: number, z: number, sx: number, sy: number, sz: number): Mesh => { m.position.set(x, y, z); m.scaling.set(sx, sy, sz); return m; };
  const ball = (d: number): Mesh => MeshBuilder.CreateSphere("gs", { diameter: d, segments: 6 }, scene);
  const merged = Mesh.MergeMeshes([
    part(ball(0.2), 0, 0.14, 0, 0.9, 0.9, 1.4), part(ball(0.13), 0, 0.24, 0.15, 1, 1, 1), // body, head
    part(ball(0.08), 0.045, 0.31, 0.14, 0.6, 1.2, 0.6), part(ball(0.08), -0.045, 0.31, 0.14, 0.6, 1.2, 0.6), // ears
    part(ball(0.2), 0, 0.27, -0.16, 0.55, 1.5, 0.8), // tail curled up behind
  ], true)!;
  merged.name = "goldenSquirrel";
  const mat = new StandardMaterial("goldenSquirrel", scene);
  mat.diffuseColor = new Color3(1, 0.78, 0.15);
  mat.emissiveColor = new Color3(0.55, 0.38, 0.04); // reads as gold even in shade
  mat.specularColor = new Color3(1, 0.9, 0.5);
  merged.material = mat;
  merged.isPickable = false;
  merged.alwaysSelectAsActiveMesh = true;
  return merged;
}

/** Fifteen golden squirrels sitting at the foot of trees across campus. Walk up to one to collect it; the count is saved. */
class GoldenSquirrels implements System {
  private mesh: Mesh;
  private buf: Float32Array;
  private t = 0;
  private hinted = new Set<number>();

  constructor(scene: Scene, private events: EventBus, private save: SaveData, private spots: readonly SquirrelSpot[], private heightAt: (x: number, z: number) => number, private pos: () => { x: number; z: number }) {
    this.mesh = buildMesh(scene);
    this.buf = new Float32Array(spots.length * 16);
    this.mesh.thinInstanceSetBuffer("matrix", this.buf, 16, false);
  }

  update(dt: number): void {
    this.t += dt;
    const me = this.pos(), done = new Set(this.save.goldenSquirrels ?? []);
    this.spots.forEach((s, i) => {
      const d = Math.hypot(s.x - me.x, s.z - me.z);
      if (!done.has(i) && d < G.grabM) {
        this.save.goldenSquirrels = [...done, i];
        writeSave(this.save);
        done.add(i);
        this.events.emit("squirrelFound", { found: done.size, total: this.spots.length });
        this.events.emit("toast", { title: "Golden squirrel", body: `${done.size} of ${this.spots.length} found` });
      } else if (!done.has(i) && d < G.hintM && !this.hinted.has(i)) {
        this.hinted.add(i);
        this.events.emit("toast", { title: "Something glints", body: "A golden squirrel is hiding near a tree." });
      }
      const y = this.heightAt(s.x, s.z) + Math.abs(Math.sin(this.t * 2 + i)) * G.bobM;
      const m = Matrix.Scaling(done.has(i) ? 0 : G.scale, G.scale, G.scale).multiply(Matrix.RotationY(s.yaw)).multiply(Matrix.Translation(s.x, y, s.z));
      m.copyToArray(this.buf, i * 16);
    });
    this.mesh.thinInstanceBufferUpdated("matrix");
  }
}

/** Reads the tree data, picks the hiding places, and returns the system. Null when the data is missing: the hunt is optional. */
export async function loadGoldenSquirrels(scene: Scene, events: EventBus, save: SaveData, heightAt: (x: number, z: number) => number, pos: () => { x: number; z: number }): Promise<System | null> {
  try {
    const [tr, br, pr] = await Promise.all([fetch("/world/trees.json"), fetch("/world/buildings.json"), fetch("/world/paths.json")]);
    if (!tr.ok || !br.ok || !pr.ok) return null;
    const { trees } = (await tr.json()) as { trees: { x: number; z: number; crownRadius: number; genus?: string }[] };
    const footprints = ((await br.json()) as { footprint: [number, number][] }[]).map((b) => b.footprint);
    const onRoad = roadTest(((await pr.json()) as (Road & { kind: string; area?: boolean })[]).filter((q) => q.kind === "road" && !q.area));
    // Same trees the game plants: inside the play zone, off the roads, clear of walls.
    const near = trees.filter((t) => inPlayZone(t.x, t.z) && Math.hypot(t.x, t.z) < G.maxFromOriginM && !onRoad(t.x, t.z, 2)
      && !treeHitsBuilding(t.x, t.z, t.crownRadius, footprints, t.genus ? 0 : CONFIG.trees.buildingClearFrac));
    return new GoldenSquirrels(scene, events, save, pickSquirrelSpots(near), heightAt, pos);
  } catch {
    return null;
  }
}
