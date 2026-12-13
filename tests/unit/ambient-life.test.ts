import { Mesh, NullEngine, Scene } from "@babylonjs/core";
import { expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { AmbientLife } from "../../src/systems/ambientLife";

it("keeps rabbits scarce and alternates daytime falcons and nighttime owls", () => {
  const engine = new NullEngine();
  const scene = new Scene(engine);
  let hour = 12;
  const life = new AmbientLife(scene, [], () => 0, () => ({ x: 0, z: 0 }), () => hour);
  try {
    const a = CONFIG.ambient;
    const advance = (seconds: number) => {
      for (let i = 0; i < seconds * 10; i++) life.update(0.1);
    };
    advance(a.huntFirst + 1);
    expect((scene.getMeshByName("rabbit") as Mesh).thinInstanceCount).toBe(a.rabbitCount);
    expect(a.rabbitCount).toBeLessThan(a.squirrelCount);
    expect(scene.getMeshByName("falcon")?.isVisible).toBe(true);
    expect(scene.getMeshByName("owl")?.isVisible).toBe(false);
    hour = 0;
    advance(a.huntDuration);
    expect(scene.getMeshByName("falcon")?.isVisible).toBe(false);
    advance(a.huntInterval - a.huntDuration);
    expect(scene.getMeshByName("owl")?.isVisible).toBe(true);
    expect(scene.getMeshByName("falcon")?.isVisible).toBe(false);
  } finally {
    life.dispose();
    engine.dispose();
  }
});
