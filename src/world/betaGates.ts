import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial } from "@babylonjs/core";
import { gridPoint } from "../../shared/grid";
import { KA, kaGate, kaFence } from "../../shared/offcampus/kappa-alpha";
import { BETA, betaGates, yardFence } from "../../shared/offcampus/beta-theta-pi";
import type { Circle, Colliders } from "../props/colliders";

export function betaGateController(scene: Scene, colliders: Colliders, heightAt: (x: number, z: number) => number,
  player: () => { x: number; z: number; y: number }) {
  const beta = slidingGatesForYard(scene, colliders, player, BETA.massing.grid, betaGates, yardFence, heightAt(...gridPoint(BETA.massing.grid, -260, 90)) + 0.08);
  const ka = slidingGatesForYard(scene, colliders, player, KA.massing.grid, [kaGate], kaFence, heightAt(...gridPoint(KA.massing.grid, -347.44, 33.05)) + 0.09);
  return { update(dt: number) { beta.update(dt); ka.update(dt); } };
}

function slidingGatesForYard(scene: Scene, colliders: Colliders, player: () => { x: number; z: number; y: number },
  grid: number, panels: readonly { u: number; start: number; end: number; slide: number }[],
  fence: typeof yardFence, y0: number) {
  const iron = new StandardMaterial("betaIron", scene);
  iron.diffuseColor = new Color3(0.08, 0.08, 0.085);
  iron.specularColor = Color3.Black();
  for (const { points } of fence) for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1]!, [c, d] = points[i]!;
    const count = Math.ceil(Math.hypot(c - a, d - b) / 0.22);
    for (let j = 0; j <= count; j++) {
      const [x, z] = gridPoint(grid, a + (c - a) * j / count, b + (d - b) * j / count);
      colliders.add({ x, z, r: 0.085, y0, h: 1.76 });
    }
  }
  const gates = panels.map(({ u, start, end, slide }) => {
    const mid = (start + end) / 2, span = end - start;
    const [x, z] = gridPoint(grid, u - Math.sign(slide) * 0.09, mid);
    const parts: Mesh[] = [];
    function bar(offset: number, y: number, width: number, height: number) {
      const mesh = MeshBuilder.CreateBox("gateBar", { width, height, depth: 0.045 }, scene);
      mesh.position.set(offset, y, 0);
      parts.push(mesh);
    }
    for (const y of [0.12, 1.71]) bar(0, y, span, 0.055);
    for (let i = 0; i <= 13; i++) bar(span * (i / 13 - 0.5), 0.92, i === 0 || i === 13 ? 0.055 : 0.027, 1.65);
    const panel = Mesh.MergeMeshes(parts, true)!;
    panel.name = "betaGate";
    panel.material = iron;
    panel.rotation.y = grid * Math.PI / 180;
    const circles: Circle[] = Array.from({ length: 9 }, () => ({ x, z, y0, r: 0.075, h: 1.76 }));
    let open = 0;
    function place() {
      const shift = open * slide * (span + 0.08);
      const [dx, dz] = gridPoint(grid, 0, shift);
      panel.position.set(x + dx, y0, z + dz);
      circles.forEach((circle, i) => {
        const [a, b] = gridPoint(grid, 0, shift + span * (i / 8 - 0.5));
        circle.x = x + a;
        circle.z = z + b;
      });
    }
    place();
    colliders.addDynamic(visit => { for (const circle of circles) visit(circle); });
    return (dt: number) => {
      const p = player();
      const near = Math.abs(p.y - y0) < 3 && Math.hypot(p.x - x, p.z - z) < 3.6;
      const next = Math.max(0, Math.min(1, open + dt * (near ? 3 : -1.5)));
      if (next !== open) { open = next; place(); }
    };
  });
  return { update(dt: number) { for (const tick of gates) tick(dt); } };
}
