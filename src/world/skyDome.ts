import { Effect, Mesh, MeshBuilder, Scene, ShaderMaterial, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { Rgb } from "./sky";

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
void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.0);
  vec3 col = mix(horizon, zenith, pow(h, 0.55));
  float s = max(dot(d, sunDir), 0.0);
  col += sunColor * (pow(s, discPower) * 3.0 + pow(s, haloPower) * haloStrength);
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
      uniforms: ["worldViewProjection", "horizon", "zenith", "sunDir", "sunColor", "discPower", "haloPower", "haloStrength"],
    });
    this.mat.backFaceCulling = false;
    this.mat.fogEnabled = false;
    this.mat.setFloat("discPower", K.sunDiscPower);
    this.mat.setFloat("haloPower", K.sunHaloPower);
    this.mat.setFloat("haloStrength", K.sunHaloStrength);
    this.mesh.material = this.mat;
  }

  set(horizon: Rgb, zenith: Rgb, toSun: readonly [number, number, number], sunColor: Rgb, sunVisible: boolean): void {
    this.mat.setVector3("horizon", new Vector3(...horizon));
    this.mat.setVector3("zenith", new Vector3(...zenith));
    this.mat.setVector3("sunDir", new Vector3(...toSun));
    this.mat.setVector3("sunColor", sunVisible ? new Vector3(...sunColor) : Vector3.Zero());
  }
}
