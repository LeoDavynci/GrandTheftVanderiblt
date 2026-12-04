import { Effect, Mesh, MeshBuilder, Scene, ShaderMaterial, Vector2, Vector3, Vector4 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { CloudLook, Rgb } from "./sky";
import { starVisibility } from "./nightMath";

const K = CONFIG.sky;
const N = CONFIG.night;
const H = K.hills;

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
uniform float cloudToon;
uniform float hillAmt;
uniform vec2 cloudFade;
uniform float starAmt;
uniform vec4 starCfg; // cell, density, brightness, twinkle speed
uniform vec3 moonDir;
uniform vec3 moonColor;
uniform vec3 moonCfg; // disc cosine, halo power, halo strength
uniform float moonAmt;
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
float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.0);
  vec3 col = mix(horizon, zenith, pow(h, 0.55));
  float s = max(dot(d, sunDir), 0.0);
  col += sunColor * (pow(s, discPower) * 3.0 + pow(s, haloPower) * haloStrength);
  if (d.y < 0.2) {
    // Distant hills: two flat blue-grey ridges (far, near) cut into the horizon, hazier with distance. Only drawn by day: night sets hillAmt to 0.
    float ang = atan(d.x, d.z);
    float far = ${H.farBase.toFixed(4)} + ${H.farAmp.toFixed(4)} * (0.6 * vnoise(vec2(ang * 2.2, 3.0)) + 0.4 * vnoise(vec2(ang * 6.0, 4.0)));
    float near = ${H.nearBase.toFixed(4)} + ${H.nearAmp.toFixed(4)} * (0.65 * vnoise(vec2(ang * 3.5, 11.0)) + 0.35 * vnoise(vec2(ang * 9.0, 12.0)));
    vec3 hz = horizon;
    if (d.y < far) col = mix(col, mix(hz, vec3(0.34, 0.5, 0.68), ${H.farMix.toFixed(2)}), hillAmt);
    if (d.y < near) col = mix(col, mix(hz, vec3(0.26, 0.42, 0.58), ${H.nearMix.toFixed(2)}), hillAmt);
  }
  if (starAmt > 0.01 && d.y > ${N.starMinY.toFixed(3)}) {
    // Stars: one jittered point per cell of a grid over the direction, stretched flatter toward the horizon.
    vec3 g = d * starCfg.x;
    vec3 id = floor(g);
    vec3 f = fract(g) - 0.5;
    float r = hash3(id);
    if (r < starCfg.y) {
      vec3 off = (vec3(hash3(id + 1.7), hash3(id + 5.3), hash3(id + 9.1)) - 0.5) * 0.6;
      float dist = length(f - off);
      float tw = 0.65 + 0.35 * sin(time * starCfg.w + r * 80.0);
      float b = smoothstep(0.16, 0.0, dist) * tw * (0.5 + r / starCfg.y * 0.5);
      col += vec3(0.85, 0.9, 1.0) * b * starCfg.z * starAmt * smoothstep(0.03, 0.25, d.y);
    }
  }
  if (moonAmt > 0.01) {
    float m = max(dot(d, moonDir), 0.0);
    float disc = smoothstep(moonCfg.x, moonCfg.x + 0.00015, m);
    col = mix(col, moonColor * 1.6, disc * moonAmt);
    col += moonColor * pow(m, moonCfg.y) * moonCfg.z * moonAmt;
  }
  if (cloudOpacity > 0.01 && d.y > cloudFade.x) {
    float dens, lit;
    if (cloudToon > 0.5) {
      // Cartoon cumulus: three stacked layers of horizon banks (far low, near high), flat bottoms, ragged detailed tops, three flat tones.
      float ang = atan(d.x, d.z) + cloudWind.x * time * ${CONFIG.clouds.toonDrift.toFixed(2)};
      float thr = (1.0 - cloudCoverage) * 0.78;
      dens = 0.0; lit = 1.0;
      for (int l = 0; l < 3; l++) {
        float fl = float(l), s = fl * 13.7;
        float n = 0.42 * vnoise(vec2(ang * 4.0 + s, s)) + 0.28 * vnoise(vec2(ang * 11.0 + s, 2.0 + s)) + 0.18 * vnoise(vec2(ang * 29.0 + s, 5.0)) + 0.12 * vnoise(vec2(ang * 61.0 + s, 8.0));
        float base = 0.04 + fl * 0.045 + 0.025 * vnoise(vec2(ang * 1.5 + s, 9.0));
        float top = base + max(n - thr, 0.0) * (0.2 + 0.07 * fl);
        float rag = 0.012 * (vnoise(vec2(ang * 90.0 + s, d.y * 140.0)) - 0.5);
        if (d.y > base && d.y < top + rag && top > base + 0.012) {
          float t = (d.y - base) / max(top - base, 0.001);
          dens = 1.0; lit = t > 0.55 ? 1.0 : (t > 0.22 ? 0.55 : 0.0); // nearer layers overwrite farther ones
        }
      }
    } else {
      vec2 p = d.xz / (d.y + 0.15) * cloudScale + cloudWind * time;
      float n = fbm(p);
      dens = smoothstep(1.0 - cloudCoverage - cloudSoft, 1.0 - cloudCoverage + cloudSoft, n);
      // A second sample nudged toward the sun: less cloud there means the sun-facing side is thin and bright.
      float toward = fbm(p + sunDir.xz * 0.12);
      lit = clamp(0.5 + (n - toward) * 3.0, 0.0, 1.0);
    }
    vec3 cc = mix(cloudShade, cloudLight, lit);
    float a = dens * cloudOpacity * (cloudToon > 0.5 ? 1.0 : smoothstep(cloudFade.x, cloudFade.y, d.y));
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
      uniforms: ["worldViewProjection", "horizon", "zenith", "sunDir", "sunColor", "discPower", "haloPower", "haloStrength", "time", "cloudLight", "cloudShade", "cloudOpacity", "cloudScale", "cloudWind", "cloudCoverage", "cloudSoft", "cloudToon", "hillAmt", "cloudFade", "starAmt", "starCfg", "moonDir", "moonColor", "moonCfg", "moonAmt"],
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
    this.mat.setFloat("cloudToon", C.toon ? 1 : 0);
    this.mat.setVector2("cloudFade", new Vector2(...C.horizonFade));
    this.mat.setVector4("starCfg", new Vector4(N.starCell, N.starDensity, N.starBright, N.starTwinkle));
    this.mat.setVector3("moonColor", new Vector3(...N.moonColor));
    this.mat.setVector3("moonCfg", new Vector3(N.moonSize, N.moonHalo, N.moonHaloStrength));
    this.mat.setFloat("hillAmt", 1);
    this.mat.setFloat("starAmt", 0);
    this.mat.setFloat("moonAmt", 0);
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
    // Night extras are derived here, so no new call is needed: stars from zenith darkness, moon when the sun is hidden.
    const stars = starVisibility(zenith);
    this.mat.setFloat("starAmt", stars);
    this.mat.setFloat("hillAmt", 1 - stars); // hills fade out as the stars come up
    this.mat.setVector3("moonDir", new Vector3(...toSun));
    this.mat.setFloat("moonAmt", sunVisible ? 0 : stars);
  }
}
