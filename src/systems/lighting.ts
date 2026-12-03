import { CascadedShadowGenerator, Color3, DirectionalLight, DynamicTexture, HemisphericLight, Mesh, MeshBuilder, type AbstractMesh, Scene, ShadowGenerator, StandardMaterial, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { isShadowCaster, isShadowReceiver } from "./shadowRules";
import { cloudLook, skyState } from "../world/sky";
import { SkyDome } from "../world/skyDome";
import type { TimeOfDay } from "./timeOfDay";

const L = CONFIG.lighting;
const F = CONFIG.shadowFx;
const REFRESH_SEC = 0; // every frame: the sun direction drives shadows, and stepping it twice a second made them jump

// Sun and moon by time of day, ambient fill, sky and fog color, and a shadow map that follows the player.
export class Lighting implements System {
  readonly sun: DirectionalLight;
  private ambient: HemisphericLight;
  private shadows: ShadowGenerator;
  private cascaded = false;
  private blob: Mesh;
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

    // Cascades follow the active camera; with no camera yet (or cascades off) use the single follow-player map.
    let sg: ShadowGenerator;
    if (F.cascades && scene.activeCamera) {
      const c = new CascadedShadowGenerator(F.cascadeMapSize, this.sun);
      c.numCascades = F.cascadeCount;
      c.lambda = F.cascadeLambda;
      c.shadowMaxZ = F.cascadeDistance;
      c.stabilizeCascades = true; // stops shimmer when the camera turns
      c.bias = F.cascadeBias;
      c.normalBias = F.cascadeNormalBias;
      sg = c;
      this.cascaded = true;
    } else {
      sg = new ShadowGenerator(L.shadowMapSize, this.sun);
      sg.bias = L.shadowBias;
      sg.normalBias = L.normalBias;
    }
    sg.usePercentageCloserFiltering = true;
    sg.filteringQuality = ShadowGenerator.QUALITY_MEDIUM;
    sg.transparencyShadow = false;
    this.shadows = sg;

    this.dome = new SkyDome(scene);
    scene.fogMode = Scene.FOGMODE_LINEAR;
    scene.fogStart = CONFIG.fog.start;
    scene.fogEnd = CONFIG.fog.end;
    scene.meshes.forEach((m) => this.register(m));
    // Merged meshes are renamed after creation, so read the name on the next frame.
    scene.onNewMeshAddedObservable.add((m) => scene.onBeforeRenderObservable.addOnce(() => { if (!m.isDisposed()) this.register(m); }));
    this.blob = this.makeBlob();
    this.apply();
  }

  /** Streamed chunk meshes announce themselves by name. Casters leave the shadow map when they dispose. */
  private register(m: AbstractMesh): void {
    if (isShadowCaster(m.name)) {
      this.shadows.addShadowCaster(m as Mesh);
      m.onDisposeObservable.addOnce(() => this.shadows.removeShadowCaster(m as Mesh));
    }
    if (isShadowReceiver(m.name)) m.receiveShadows = true;
  }

  /** Soft dark disc under the player, a cheap contact shadow that the shadow map is too coarse to give. */
  private makeBlob(): Mesh {
    const tex = new DynamicTexture("blobTex", 64, this.scene, true);
    const ctx = tex.getContext() as unknown as CanvasRenderingContext2D;
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(0,0,0,${F.blobAlpha})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    tex.hasAlpha = true;
    tex.update(true);
    const mat = new StandardMaterial("blobMat", this.scene);
    mat.diffuseTexture = tex;
    mat.useAlphaFromDiffuseTexture = true;
    mat.disableLighting = true;
    mat.emissiveColor = Color3.Black();
    mat.specularColor = Color3.Black();
    mat.backFaceCulling = false;
    mat.zOffset = -2; // wins the depth fight with the ground
    const m = MeshBuilder.CreateDisc("playerBlob", { radius: F.blobRadius, tessellation: 16 }, this.scene);
    m.rotation.x = Math.PI / 2;
    m.material = mat;
    m.isPickable = false;
    return m;
  }

  private apply(): void {
    const s = skyState(this.time.hour);
    const d = new Vector3(-s.toLight[0], -s.toLight[1], -s.toLight[2]);
    this.sun.direction.copyFrom(d);
    this.sun.intensity = s.sunIntensity;
    this.sun.diffuse = new Color3(...s.sunColor);
    this.sun.specular = new Color3(0, 0, 0);
    this.ambient.intensity = s.ambient;
    this.ambient.diffuse = new Color3(...s.ambientColor);
    const sky = new Color3(...s.sky);
    this.scene.clearColor.set(sky.r, sky.g, sky.b, 1);
    this.scene.fogColor = sky;
    // Windows and lamp heads glow once the sun is low. Materials with metadata.glow opt in; there are only a handful.
    const night = 1 - Math.min(1, Math.max(0, (s.elevationDeg + 3) / 9));
    for (const m of this.scene.materials) {
      const g = (m.metadata as { glow?: number[] } | null)?.glow;
      if (!g) continue;
      const sm = m as StandardMaterial;
      // A glow texture is black except the lit windows, so fade its level. A flat emissive color would light the whole wall.
      if (sm.emissiveTexture) sm.emissiveTexture.level = night;
      else sm.emissiveColor.set(g[0]! * night, g[1]! * night, g[2]! * night);
    }
    this.dome.setClouds(cloudLook(s, CONFIG.clouds.nightOpacity, CONFIG.clouds.sunsetTint));
    this.dome.set(s.sky, s.zenith, s.toSun, s.sunColor, s.elevationDeg > -2);
  }

  update(dt: number): void {
    this.dome.setTime((this.elapsed += dt) % 100000); // wrapped so float precision holds in long sessions
    // The shadow volume rides along with the player, snapped to a coarse grid so shadows do not crawl.
    const f = this.focus();
    this.blob.position.set(f.x, f.y - CONFIG.student.height / 2 + 0.03, f.z);
    if (this.cascaded) { if ((this.since += dt) >= REFRESH_SEC) { this.since = 0; this.apply(); } return; } // cascades follow the camera on their own
    const snap = (L.shadowHalfExtent * 2) / L.shadowMapSize * 8;
    const c = new Vector3(Math.round(f.x / snap) * snap, f.y, Math.round(f.z / snap) * snap);
    this.sun.position = c.subtract(this.sun.direction.scale(L.sunDistance));
    if ((this.since += dt) >= REFRESH_SEC) { this.since = 0; this.apply(); }
  }
}
