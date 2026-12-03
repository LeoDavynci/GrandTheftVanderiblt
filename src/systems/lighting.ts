import { Color3, DirectionalLight, HemisphericLight, Mesh, type AbstractMesh, Scene, ShadowGenerator, StandardMaterial, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { cloudLook, skyState } from "../world/sky";
import { SkyDome } from "../world/skyDome";
import type { TimeOfDay } from "./timeOfDay";

const L = CONFIG.lighting;
const REFRESH_SEC = 0.5; // sky colors change slowly, no need to touch them every frame

// Sun and moon by time of day, ambient fill, sky and fog color, and a shadow map that follows the player.
export class Lighting implements System {
  readonly sun: DirectionalLight;
  private ambient: HemisphericLight;
  private shadows: ShadowGenerator;
  private since = REFRESH_SEC;
  private dome: SkyDome;
  private elapsed = 0;

  constructor(private scene: Scene, private time: TimeOfDay, private focus: () => Vector3) {
    this.ambient = new HemisphericLight("ambient", new Vector3(0, 1, 0), scene);
    this.ambient.groundColor = new Color3(...L.groundColor);
    this.sun = new DirectionalLight("sun", new Vector3(0, -1, 0), scene);
    this.sun.autoUpdateExtends = false;
    const e = L.shadowHalfExtent;
    this.sun.orthoLeft = -e; this.sun.orthoRight = e; this.sun.orthoTop = e; this.sun.orthoBottom = -e;
    this.sun.shadowMinZ = 1;
    this.sun.shadowMaxZ = L.sunDistance * 2;

    const sg = new ShadowGenerator(L.shadowMapSize, this.sun);
    sg.usePercentageCloserFiltering = true;
    sg.filteringQuality = ShadowGenerator.QUALITY_MEDIUM;
    sg.bias = L.shadowBias;
    sg.normalBias = L.normalBias;
    sg.transparencyShadow = false;
    this.shadows = sg;

    this.dome = new SkyDome(scene);
    scene.fogMode = Scene.FOGMODE_LINEAR;
    scene.fogStart = CONFIG.fog.start;
    scene.fogEnd = CONFIG.fog.end;
    scene.meshes.forEach((m) => this.register(m));
    scene.onNewMeshAddedObservable.add((m) => this.register(m));
    this.apply();
  }

  /** Streamed chunk meshes announce themselves by name. Casters leave the shadow map when they dispose. */
  private register(m: AbstractMesh): void {
    const n = m.name;
    if (n.startsWith("buildings_") || n.startsWith("treeL0_") || n.startsWith("treeL1_") || n.startsWith("benchL0_")) {
      this.shadows.addShadowCaster(m as Mesh);
      m.receiveShadows = true;
      m.onDisposeObservable.addOnce(() => this.shadows.removeShadowCaster(m as Mesh));
    } else if (n.endsWith("_terrain") || n.startsWith("paths_")) m.receiveShadows = true;
  }

  private apply(): void {
    const s = skyState(this.time.hour);
    const d = new Vector3(-s.toSun[0], -s.toSun[1], -s.toSun[2]);
    this.sun.direction.copyFrom(d);
    this.sun.intensity = s.sunIntensity;
    this.sun.diffuse = new Color3(...s.sunColor);
    this.sun.specular = new Color3(0, 0, 0);
    this.ambient.intensity = s.ambient;
    this.ambient.diffuse = new Color3(...s.sky).scale(0.6).add(new Color3(0.4, 0.4, 0.4));
    const sky = new Color3(...s.sky);
    this.scene.clearColor.set(sky.r, sky.g, sky.b, 1);
    this.scene.fogColor = sky;
    // Windows and lamp heads glow once the sun is low. Materials with metadata.glow opt in; there are only a handful.
    const night = 1 - Math.min(1, Math.max(0, (s.elevationDeg + 3) / 9));
    for (const m of this.scene.materials) {
      const g = (m.metadata as { glow?: number[] } | null)?.glow;
      if (g) (m as StandardMaterial).emissiveColor.set(g[0]! * night, g[1]! * night, g[2]! * night);
    }
    this.dome.setClouds(cloudLook(s, CONFIG.clouds.nightOpacity, CONFIG.clouds.sunsetTint));
    this.dome.set(s.sky, s.zenith, s.toSun, s.sunColor, s.elevationDeg > -2);
  }

  update(dt: number): void {
    this.dome.setTime((this.elapsed += dt) % 100000); // wrapped so float precision holds in long sessions
    // The shadow volume rides along with the player, snapped to a coarse grid so shadows do not crawl.
    const f = this.focus();
    const snap = (L.shadowHalfExtent * 2) / L.shadowMapSize * 8;
    const c = new Vector3(Math.round(f.x / snap) * snap, f.y, Math.round(f.z / snap) * snap);
    this.sun.position = c.subtract(this.sun.direction.scale(L.sunDistance));
    if ((this.since += dt) >= REFRESH_SEC) { this.since = 0; this.apply(); }
  }
}
