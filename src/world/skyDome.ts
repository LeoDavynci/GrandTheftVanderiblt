import { Effect, Mesh, MeshBuilder, Scene, ShaderMaterial, Vector2, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { CloudLook, Rgb } from "./sky";

const K = CONFIG.sky;

Effect.ShadersStore["skyDomeVertexShader"] = `
precision highp float;
attribute vec3 position;
uniform mat4 worldViewProjection;
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = worldViewProjection * vec4(position, 1.0);
}`;

Effect.ShadersStore["skyDomeFragmentShader"] = `
precision highp float;
varying vec3 vDir;
uniform vec3 horizon;
uniform vec3 zenith;
uniform vec3 sunDir;
uniform vec3 sunColor;
uniform float discPower;
uniform float haloPower;
uniform float haloStrength;
uniform float time;
uniform vec3 cloudLight;
uniform vec3 cloudShade;
uniform float cloudOpacity;
uniform float cloudScale;
uniform vec2 cloudWind;
uniform float cloudCoverage;
uniform float cloudSoft;
uniform vec2 cloudFade;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + 17.0; a *= 0.5; }
  return v;
}
void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.0);
  vec3 col = mix(horizon, zenith, pow(h, 0.55));
  float s = max(dot(d, sunDir), 0.0);
  col += sunColor * (pow(s, discPower) * 3.0 + pow(s, haloPower) * haloStrength);
  if (cloudOpacity > 0.01 && d.y > cloudFade.x) {
    vec2 p = d.xz / (d.y + 0.15) * cloudScale + cloudWind * time;
    float n = fbm(p);
    float dens = smoothstep(1.0 - cloudCoverage - cloudSoft, 1.0 - cloudCoverage + cloudSoft, n);
    // A second sample nudged toward the sun: less cloud there means the sun-facing side is thin and bright.
    float toward = fbm(p + sunDir.xz * 0.12);
    float lit = clamp(0.5 + (n - toward) * 3.0, 0.0, 1.0);
    vec3 cc = mix(cloudShade, cloudLight, lit);
    float a = dens * cloudOpacity * smoothstep(cloudFade.x, cloudFade.y, d.y);
    col = mix(col, cc, a);
    col += sunColor * pow(s, haloPower) * dens * 0.15 * cloudOpacity; // silver lining near the sun
  }
  gl_FragColor = vec4(col, 1.0);
}`;

/** A gradient sky with a sun disc and halo. It follows the camera, never shows fog, and is drawn behind everything. */
export class SkyDome {
  private mat: ShaderMaterial;
  readonly mesh: Mesh;

  constructor(scene: Scene) {
    this.mesh = MeshBuilder.CreateSphere("skyDome", { diameter: K.domeRadius * 2, segments: 16, sideOrientation: Mesh.BACKSIDE }, scene);
    this.mesh.infiniteDistance = true;
    this.mesh.isPickable = false;
    this.mesh.alwaysSelectAsActiveMesh = true;
    this.mat = new ShaderMaterial("skyDome", scene, "skyDome", {
      attributes: ["position"],
      uniforms: ["worldViewProjection", "horizon", "zenith", "sunDir", "sunColor", "discPower", "haloPower", "haloStrength", "time", "cloudLight", "cloudShade", "cloudOpacity", "cloudScale", "cloudWind", "cloudCoverage", "cloudSoft", "cloudFade"],
    });
    this.mat.backFaceCulling = false;
    this.mat.fogEnabled = false;
    this.mat.setFloat("discPower", K.sunDiscPower);
    this.mat.setFloat("haloPower", K.sunHaloPower);
    this.mat.setFloat("haloStrength", K.sunHaloStrength);
    const C = CONFIG.clouds;
    this.mat.setFloat("cloudScale", C.scale);
    this.mat.setVector2("cloudWind", new Vector2(...C.wind));
    this.mat.setFloat("cloudCoverage", C.coverage);
    this.mat.setFloat("cloudSoft", C.softness);
    this.mat.setVector2("cloudFade", new Vector2(...C.horizonFade));
    this.mesh.material = this.mat;
  }

  setTime(seconds: number): void { this.mat.setFloat("time", seconds); }

  setClouds(c: CloudLook): void {
    this.mat.setVector3("cloudLight", new Vector3(...c.light));
    this.mat.setVector3("cloudShade", new Vector3(...c.shade));
    this.mat.setFloat("cloudOpacity", c.opacity);
  }

  set(horizon: Rgb, zenith: Rgb, toSun: readonly [number, number, number], sunColor: Rgb, sunVisible: boolean): void {
    this.mat.setVector3("horizon", new Vector3(...horizon));
    this.mat.setVector3("zenith", new Vector3(...zenith));
    this.mat.setVector3("sunDir", new Vector3(...toSun));
    this.mat.setVector3("sunColor", sunVisible ? new Vector3(...sunColor) : Vector3.Zero());
  }
}
