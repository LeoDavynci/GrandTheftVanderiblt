import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import type { Walker } from "../player/walker";

const R = CONFIG.rides;
type Kind = "scooter" | "bike";

interface Ride { kind: Kind; mesh: Mesh; x: number; z: number; y: number }

const COLORS: Record<Kind, Color3> = { scooter: new Color3(0.1, 0.7, 0.45), bike: new Color3(0.85, 0.3, 0.15) };

// Parked scooters and bikes at racks. E mounts the nearest one in range, E again dismounts beside it.
// shortcut: a handful of plain meshes, switch to thin instances if racks grow past about 50.
export class Rides implements System {
  private rides: Ride[] = [];
  private current: Ride | null = null;

  constructor(scene: Scene, private input: Input, private walker: Walker, origin: { x: number; z: number }, heightAt: (x: number, z: number) => number) {
    for (const r of R.racks) {
      const x = origin.x + r.dx, z = origin.z + r.dz;
      this.rides.push({ kind: r.kind, mesh: this.build(scene, r.kind), x, z, y: heightAt(x, z) });
    }
    for (const r of this.rides) this.place(r, 0);
  }

  private build(scene: Scene, kind: Kind): Mesh {
    // Deck, stem and handlebar in one mesh. Bikes are longer. Local +z is forward.
    const len = kind === "bike" ? 1.6 : 1.1;
    const deck = MeshBuilder.CreateBox("deck", { width: 0.25, height: 0.06, depth: len }, scene);
    deck.position.y = 0.2;
    const stem = MeshBuilder.CreateBox("stem", { width: 0.05, height: 0.9, depth: 0.05 }, scene);
    stem.position.set(0, 0.65, len / 2 - 0.1);
    const bar = MeshBuilder.CreateBox("bar", { width: 0.5, height: 0.05, depth: 0.05 }, scene);
    bar.position.set(0, 1.1, len / 2 - 0.1);
    const mesh = Mesh.MergeMeshes([deck, stem, bar], true) as Mesh;
    const mat = new StandardMaterial(kind, scene);
    mat.diffuseColor = COLORS[kind];
    mesh.material = mat;
    mesh.isPickable = false;
    return mesh;
  }

  private place(r: Ride, yaw: number): void {
    r.mesh.position.set(r.x, r.y, r.z);
    r.mesh.rotation.y = yaw;
  }

  update(): void {
    const w = this.walker;
    if (this.current) {
      const p = w.pose;
      Object.assign(this.current, { x: p.x, y: p.y, z: p.z });
      this.place(this.current, p.yaw);
    }
    if (!this.input.pressed("KeyE")) return;
    if (this.current) {
      // Step off to the right of the ride, then leave it where it stands.
      const p = w.pose;
      w.dismount();
      w.body.position.x += Math.cos(p.yaw) * R.dismountSide;
      w.body.position.z -= Math.sin(p.yaw) * R.dismountSide;
      this.current = null;
      return;
    }
    const p = w.pose;
    let best: Ride | null = null; let bestD: number = R.mountRange;
    for (const r of this.rides) {
      const d = Math.hypot(r.x - p.x, r.z - p.z);
      if (d < bestD) { best = r; bestD = d; }
    }
    if (best) {
      this.current = best;
      w.mount(CONFIG[best.kind]);
    }
  }
}
