import { type InstancedMesh, MeshBuilder, type Scene } from "@babylonjs/core";
import type { System } from "../core/game";
import { merge, paint, vertexColorMaterial } from "../player/avatar";
import type { Colliders } from "../props/colliders";
import { type Junction, type Light, lightFor } from "../props/junctions";
import { CONFIG } from "../core/config";

const J = CONFIG.junctions;
type RGB = readonly [number, number, number];
const LAMPS: Record<Light, { color: RGB; y: number }> = { red: { color: [1, 0.12, 0.08], y: 4.35 }, yellow: { color: [1, 0.75, 0.05], y: 4.0 }, green: { color: [0.1, 0.95, 0.35], y: 3.65 } };

// A stop sign or traffic light on the right-hand corner of every approach. Only the lit lamp of each light is drawn.
export class Signals implements System {
  time = 0;
  private lamps: { j: Junction; yaw: number; light: Light; mesh: InstancedMesh }[] = [];

  constructor(scene: Scene, junctions: readonly Junction[], heightAt: (x: number, z: number) => number, onRoad: (x: number, z: number) => boolean, colliders?: Colliders) {
    const mat = vertexColorMaterial(scene, "signals");
    const glow = vertexColorMaterial(scene, "signalLamp");
    glow.disableLighting = true;
    glow.emissiveColor.set(1, 1, 1);
    const box = (w: number, h: number, d: number, c: RGB, y: number) => paint(MeshBuilder.CreateBox("b", { width: w, height: h, depth: d }, scene), c, 0, y, 0);
    const POLE: RGB = [0.16, 0.17, 0.18];
    const post = (h: number) => paint(MeshBuilder.CreateCylinder("p", { diameter: 0.12, height: h, tessellation: 8 }, scene), POLE, 0, h / 2, 0);
    const octagon = (d: number, c: RGB, z: number) => {
      const m = paint(MeshBuilder.CreateCylinder("o", { diameter: d, height: 0.03, tessellation: 8 }, scene), c, 0, 2.45, z);
      m.rotation.set(Math.PI / 2, Math.PI / 8, 0);
      return m;
    };
    const bar = box(0.5, 0.13, 0.02, [0.95, 0.95, 0.92], 2.45);
    bar.position.z = -0.05;
    const light = merge([post(3.5), box(0.42, 1.2, 0.3, POLE, 4.0)], "signalPole", mat);
    const stop = merge([post(2.3), octagon(0.86, [0.95, 0.95, 0.92], 0), octagon(0.76, [0.75, 0.06, 0.06], -0.02), bar], "stopSign", mat);
    const bulbs = (Object.keys(LAMPS) as Light[]).map((k) => {
      const m = merge([paint(MeshBuilder.CreateSphere("l", { diameter: 0.26, segments: 6 }, scene), LAMPS[k].color)], `signal_${k}`, glow);
      m.isVisible = false;
      return [k, m] as const;
    });
    light.isVisible = stop.isVisible = false;
    for (const j of junctions) for (const yaw of j.arms) {
      const s = Math.sin(yaw), c = Math.cos(yaw);
      // Step out to the right until clear of the pavement.
      let side = J.setback, x = 0, z = 0;
      do { x = j.x - s * j.radius + c * side; z = j.z - c * j.radius - s * side; side += 0.5; } while (onRoad(x, z) && side < j.radius + 6);
      if (onRoad(x, z)) continue;
      const y = heightAt(x, z);
      const pole = (j.signal ? light : stop).createInstance("junctionPole");
      pole.position.set(x, y, z);
      pole.rotation.y = yaw;
      colliders?.add({ x, z, r: CONFIG.colliders.lampR, y0: y, h: 3 });
      if (j.signal) for (const [k, source] of bulbs) {
        const mesh = source.createInstance(`signal_${k}`);
        mesh.position.set(x - s * 0.16, y + LAMPS[k].y, z - c * 0.16); // on the face the driver sees
        this.lamps.push({ j, yaw, light: k, mesh });
      }
    }
  }

  update(dt: number): void {
    this.time += dt;
    for (const l of this.lamps) l.mesh.setEnabled(lightFor(l.j, l.yaw, this.time) === l.light);
  }
}
