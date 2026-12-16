import { NullEngine, Scene } from "@babylonjs/core";
import { expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { betaGates } from "../../shared/offcampus/beta-theta-pi";
import { Colliders } from "../../src/props/colliders";
import { betaGateController } from "../../src/world/betaGates";

it("slides each Beta gate clear of the walk and closes it after departure", () => {
  const engine = new NullEngine();
  try {
    const scene = new Scene(engine), obstacles = new Colliders();
    const player = { x: 0, y: 0, z: 0 };
    const gates = betaGateController(scene, obstacles, () => 0, () => player);
    for (const { u, start, end } of betaGates) {
      const [x, z] = gridPoint(58.6, u, (start + end) / 2);
      const blocked = () => {
        const p = obstacles.resolve(x, z, 0.28, 0.1);
        return Math.hypot(x - p.x, z - p.z) > 0.01;
      };
      expect(blocked()).toBe(true);
      Object.assign(player, { x, z });
      gates.update(0.5);
      expect(blocked()).toBe(false);
      player.x += 6;
      gates.update(1);
      expect(blocked()).toBe(true);
    }
  } finally {
    engine.dispose();
  }
});
