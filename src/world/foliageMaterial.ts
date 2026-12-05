import { MaterialPluginBase, RawTexture, Scene, StandardMaterial, Texture } from "@babylonjs/core";
import type { UniformBuffer } from "@babylonjs/core";
import { CONFIG } from "../core/config";

const F = CONFIG.foliage;

const frac = (x: number) => x - Math.floor(x);
const hash2 = (x: number, y: number, seed: number) => frac(Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453);
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Pure: tileable value noise in 0..1, lattice of `cells` wrapped at the edges. u, v in 0..1. */
export function tileNoise(u: number, v: number, cells: number, seed: number): number {
  const x = u * cells, y = v * cells, x0 = Math.floor(x), y0 = Math.floor(y), fx = smooth(x - x0), fy = smooth(y - y0);
  const h = (i: number, j: number) => hash2(((i % cells) + cells) % cells, ((j % cells) + cells) % cells, seed);
  const a = h(x0, y0) + (h(x0 + 1, y0) - h(x0, y0)) * fx, b = h(x0, y0 + 1) + (h(x0 + 1, y0 + 1) - h(x0, y0 + 1)) * fx;
  return a + (b - a) * fy;
}

/** Pure: RGBA bytes of a leaf speckle, grey between texMin and texMax so vertex and instance colors keep the hue. */
export function leafTextureData(size: number, seed: number, lo = F.texMin, hi = F.texMax): Uint8Array {
  const d = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const u = i / size, v = j / size;
    const n = 0.5 * tileNoise(u, v, 8, seed) + 0.3 * tileNoise(u, v, 16, seed + 1) + 0.2 * tileNoise(u, v, 32, seed + 2);
    const g = Math.round(255 * (lo + (hi - lo) * Math.min(1, Math.max(0, (n - 0.2) / 0.6))));
    d.set([g, g, g, 255], (j * size + i) * 4);
  }
  return d;
}

/** Pure: horizontal sway (x, z) in meters. Mirrors the GLSL below. h is local height 0..1 on the unit tree, scale is the instance height. */
export function windOffset(h: number, phase: number, t: number, scale: number, amp = F.windAmp, start = F.windStart, full = F.windFull): [number, number] {
  const k = Math.min(1, Math.max(0, (h - start) / (full - start))), f = smooth(k) * amp * scale;
  return [f * Math.sin(t + phase), f * 0.6 * Math.sin(t * 1.3 + phase * 1.7)];
}
/** Pure: sway phase from the instance origin. */
export const windPhase = (x: number, z: number) => x * 0.37 + z * 0.53;

class WindPlugin extends MaterialPluginBase {
  time = 0;
  constructor(mat: StandardMaterial) { super(mat, "TreeWind", 200, {}); this._enable(true); }
  getClassName() { return "WindPlugin"; }
  getUniforms() { return { ubo: [{ name: "windTime", size: 1, type: "float" }], vertex: "uniform float windTime;" }; }
  bindForSubMesh(ub: UniformBuffer) { ub.updateFloat("windTime", this.time); }
  getCustomCode(shaderType: string): { [point: string]: string } | null {
    if (shaderType === "fragment") {
      // Screen-door dither: fragments close to the camera are discarded on a 4x4 Bayer pattern, so walking into a crown does not blind the view.
      return {
        CUSTOM_FRAGMENT_DEFINITIONS: `const float bayer4[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);`,
        CUSTOM_FRAGMENT_MAIN_BEGIN: `
          float camDist = length(vPositionW - vEyePosition.xyz);
          float keep = clamp((camDist - ${F.fadeNear.toFixed(2)}) / ${(F.fadeFar - F.fadeNear).toFixed(2)}, 0.0, 1.0);
          ivec2 fc = ivec2(gl_FragCoord.xy) & 3;
          if (keep < (bayer4[fc.y * 4 + fc.x] + 0.5) / 16.0) discard;`,
      };
    }
    if (shaderType !== "vertex") return null;
    return {
      // Crown discs (vertex alpha below 1 = disc radius, uv = offset in radii) are rebuilt each frame in the camera's right and up directions, so every clump faces the viewer.
      CUSTOM_VERTEX_UPDATE_NORMAL: `if (color.a < 0.99) normalUpdated = vec3(0.0, 1.0, 0.0);`,
      CUSTOM_VERTEX_UPDATE_WORLDPOS: `
        float wk = clamp((positionUpdated.y - ${F.windStart.toFixed(3)}) / ${(F.windFull - F.windStart).toFixed(3)}, 0.0, 1.0);
        float wf = wk * wk * (3.0 - 2.0 * wk) * ${F.windAmp.toFixed(4)} * length(finalWorld[1].xyz);
        float wp = finalWorld[3].x * 0.37 + finalWorld[3].z * 0.53;
        if (color.a < 0.99) {
          vec2 bo = (uv - 0.5) * 2.0;
          vec3 bc = worldPos.xyz - (finalWorld * vec4(bo * color.a, 0.0, 0.0)).xyz;
          float bs = color.a * length(finalWorld[0].xyz);
          worldPos.xyz = bc + (vec3(view[0][0], view[1][0], view[2][0]) * bo.x + vec3(view[0][1], view[1][1], view[2][1]) * bo.y) * bs;
        }
        worldPos.x += wf * sin(windTime + wp);
        worldPos.z += wf * 0.6 * sin(windTime * 1.3 + wp * 1.7);`,
    };
  }
}

/** Tree material: leaf speckle texture plus wind sway. Advance with setTime. Shadow casters do not sway (the shadow pass uses its own shader). */
export function createFoliageMaterial(scene: Scene, name: string): { mat: StandardMaterial; setTime: (t: number) => void } {
  const mat = new StandardMaterial(name, scene);
  mat.specularColor.set(0, 0, 0);
  mat.backFaceCulling = false; // leaf cards are flat and seen from both sides
  const tex = RawTexture.CreateRGBATexture(leafTextureData(F.texSize, F.texSeed), F.texSize, F.texSize, scene, true, false, Texture.TRILINEAR_SAMPLINGMODE);
  tex.uScale = tex.vScale = F.uvScale;
  mat.diffuseTexture = tex;
  const plugin = new WindPlugin(mat);
  return { mat, setTime: (t) => { plugin.time = t * F.windSpeed; } };
}
