import { Color3, Material, MaterialPluginBase, Mesh, StandardMaterial, VertexData, type Scene, type SubMesh, type UniformBuffer } from "@babylonjs/core";
import { CONFIG } from "../core/config";

const G = CONFIG.grass;

/** Bends vertices sideways in the vertex shader, more with height. Phase comes from the instance position so patches move out of step. */
class GrassWind extends MaterialPluginBase {
  time = 0;
  constructor(material: Material) {
    super(material, "GrassWind", 200, {});
    this._enable(true);
  }
  getClassName(): string { return "GrassWind"; }
  getUniforms(): { ubo: { name: string; size: number; type: string }[]; vertex: string } {
    return { ubo: [{ name: "windTime", size: 1, type: "float" }], vertex: "uniform float windTime;" };
  }
  bindForSubMesh(ubo: UniformBuffer, _scene: Scene, _engine: unknown, _sub: SubMesh): void { ubo.updateFloat("windTime", this.time); }
  // shortcut: GLSL only (engine is WebGL2), add a WGSL branch if the engine moves to WebGPU
  getCustomCode(shaderType: string): Record<string, string> | null {
    if (shaderType !== "vertex") return null;
    return {
      CUSTOM_VERTEX_UPDATE_POSITION: `
        float gp = world3.x * 0.35 + world3.z * 0.27;
        float gh = positionUpdated.y * positionUpdated.y * ${G.windAmp.toFixed(3)};
        positionUpdated.x += (sin(windTime * ${G.windSpeed.toFixed(2)} + gp) + 0.5 * sin(windTime * 2.9 + gp * 1.9)) * gh;
        positionUpdated.z += cos(windTime * ${(G.windSpeed * 0.8).toFixed(2)} + gp * 1.3) * gh * 0.6;`,
    };
  }
}

function build(name: string, pos: number[], idx: number[], col: number[], scene: Scene): { mesh: Mesh; plugin: GrassWind } {
  const mesh = new Mesh(name, scene);
  const vd = new VertexData();
  vd.positions = pos; vd.indices = idx; vd.colors = col;
  vd.normals = pos.map((_, i) => (i % 3 === 1 ? 1 : 0)); // all normals up so double sided tufts light like the ground
  vd.applyToMesh(mesh);
  const mat = new StandardMaterial(name, scene);
  mat.specularColor = Color3.Black();
  mat.backFaceCulling = false;
  mesh.material = mat;
  mesh.useVertexColors = true;
  mesh.hasVertexAlpha = false;
  mesh.isPickable = false;
  mesh.alwaysSelectAsActiveMesh = true; // matrices are rewritten as the player moves, skip bounds
  mesh.receiveShadows = false; // never added to a shadow generator, so tufts neither cast nor receive
  return { mesh, plugin: new GrassWind(mat) };
}

/** Two crossed tapered quads, unit height, base width 1, dark green base to light green tip. 4 triangles. */
function tuft(scene: Scene): { mesh: Mesh; plugin: GrassWind } {
  const pos: number[] = [], idx: number[] = [], col: number[] = [];
  for (const [ax, az] of [[1, 0], [0, 1]] as const) {
    const b = pos.length / 3;
    pos.push(-0.5 * ax, 0, -0.5 * az, 0.5 * ax, 0, 0.5 * az, 0.15 * ax, 1, 0.15 * az, -0.15 * ax, 1, -0.15 * az);
    col.push(0.16, 0.32, 0.09, 1, 0.16, 0.32, 0.09, 1, 0.5, 0.68, 0.24, 1, 0.5, 0.68, 0.24, 1);
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  return build("grassTufts", pos, idx, col, scene);
}

/** A flat square head at unit height. Instance color picks white, yellow or purple. 2 triangles. */
function flower(scene: Scene): { mesh: Mesh; plugin: GrassWind } {
  const pos = [-0.5, 1, -0.5, 0.5, 1, -0.5, 0.5, 1, 0.5, -0.5, 1, 0.5];
  const col = new Array<number>(16).fill(1);
  return build("grassFlowers", pos, [0, 2, 1, 0, 3, 2], col, scene);
}

export function buildGrassMeshes(scene: Scene): { grass: Mesh; flowers: Mesh; setTime: (t: number) => void } {
  const g = tuft(scene), f = flower(scene);
  return { grass: g.mesh, flowers: f.mesh, setTime: (t) => { g.plugin.time = t; f.plugin.time = t; } };
}
