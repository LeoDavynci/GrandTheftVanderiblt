import { Color3, Mesh, PointLight, type Scene, StandardMaterial, Vector3, VertexData } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import type { Walker } from "../player/walker";
import { walkingDoor, type BuildingEntrance } from "../world/buildingEntrances";
import { emptyMesh, type MeshData } from "../world/buildingGeometry";
import { addBox } from "../world/buildingParts";
import { addSitedEntranceDoor } from "../world/buildingParts3";
import { buildAlumniInterior } from "../world/alumniInterior";
import { buildEbiInterior } from "../world/ebiInterior";
import type { InteriorBuild, InteriorLayer } from "../world/interiorParts";
import { buildKissamInterior } from "../world/kissamInterior";

const E = CONFIG.entrances;
const I = CONFIG.ebiInterior;

interface InteriorSource { name: string; elevation: number; build: () => InteriorBuild; lightColor: readonly [number, number, number] }

/** Buildings with a fitted interior, keyed by building id. Every other door opens the generic lobby. */
const INTERIORS: Record<string, InteriorSource> = {
  [I.buildingId]: { name: "ebiInterior", elevation: I.elevation, build: () => buildEbiInterior(), lightColor: [1.0, 0.92, 0.78] },
  [CONFIG.alumniInterior.buildingId]: {
    name: "alumniInterior", elevation: CONFIG.alumniInterior.elevation, build: () => buildAlumniInterior(), lightColor: CONFIG.alumniInterior.pointLightColor,
  },
  [CONFIG.kissamInterior.buildingId]: {
    name: "kissamInterior", elevation: CONFIG.kissamInterior.elevation, build: () => buildKissamInterior(), lightColor: CONFIG.kissamInterior.pointLightColor,
  },
};
type Position = Pick<BuildingEntrance, "x" | "y" | "z">;

interface Lobby {
  meshes: Mesh[];
  lights: PointLight[];
  outside: BuildingEntrance;
  returnTo: Position;
  exits: BuildingEntrance[];
}

function buildMesh(
  name: string,
  data: MeshData,
  material: StandardMaterial,
  scene: Scene,
  yOffset: number,
  collide: boolean,
): Mesh | null {
  if (!data.positions.length) return null;
  const mesh = new Mesh(name, scene);
  const vertices = new VertexData();
  vertices.positions = data.positions;
  vertices.normals = data.normals;
  vertices.colors = data.colors;
  vertices.uvs = data.uvs;
  vertices.indices = data.indices;
  vertices.applyToMesh(mesh);
  mesh.position.y = yOffset;
  mesh.layerMask = CONFIG.render.interiorLayerMask;
  mesh.checkCollisions = collide;
  mesh.isPickable = collide;
  mesh.material = material;
  mesh.freezeWorldMatrix();
  return mesh;
}

/** One generated interior is loaded on demand. Matching exits return to the exterior approach. */
export class BuildingAccess implements System {
  private loaded = new Map<string, BuildingEntrance[]>();
  private entrances: BuildingEntrance[] = [];
  private room: Lobby | undefined;
  private prompt = "";
  private readonly material: StandardMaterial;
  private readonly glassMaterial: StandardMaterial;
  private readonly glowMaterial: StandardMaterial;

  constructor(private scene: Scene, private input: Input, private walker: Walker, private events: EventBus) {
    this.material = new StandardMaterial("buildingLobby", scene);
    this.material.diffuseColor = Color3.White();
    this.material.emissiveColor = new Color3(0.16, 0.14, 0.12);
    this.material.specularColor = new Color3(0.06, 0.05, 0.04);
    this.material.maxSimultaneousLights = 10;
    this.material.fogEnabled = false;

    this.glassMaterial = new StandardMaterial("interiorGlass", scene);
    this.glassMaterial.diffuseColor = new Color3(...I.glassDiffuse);
    this.glassMaterial.emissiveColor = new Color3(...I.glassEmissive);
    this.glassMaterial.specularColor = Color3.Black();
    this.glassMaterial.fogEnabled = false;

    this.glowMaterial = new StandardMaterial("interiorGlow", scene);
    this.glowMaterial.diffuseColor = Color3.White();
    this.glowMaterial.emissiveColor = new Color3(...I.fixtureEmissive);
    this.glowMaterial.disableLighting = true;
    this.glowMaterial.fogEnabled = false;
  }

  setChunk(key: string, entrances: BuildingEntrance[]): void {
    if (entrances.length) this.loaded.set(key, entrances);
    else this.loaded.delete(key);
    this.entrances = [...this.loaded.values()].flat();
  }

  update(): void {
    const pose = this.walker.pose;
    const target = this.walker.enabled && !this.walker.riding && !this.walker.flying
      ? walkingDoor(this.room ? this.room.exits : this.entrances, pose) : undefined;
    const pressed = target ? this.input.pressed(E.interaction.key) : false; // with no door in reach the B tap is left for calling the bike
    if (target && pressed) {
      if (this.room) this.leave();
      else if (target.travel) {
        const { x, y, z, yaw } = target.travel;
        this.walker.placeAt(x, y, z, yaw);
      } else this.enter(target, pose);
      this.setPrompt("");
      return;
    }
    this.setPrompt(target ? `B  ${this.room ? (target.name ?? "Exit building") : target.travel?.prompt ?? `Enter ${target.name ?? "building"}`}` : "");
  }

  private setPrompt(text: string): void {
    if (text === this.prompt) return;
    this.prompt = text;
    this.events.emit("doorPrompt", { text });
  }

  private enter(door: BuildingEntrance, approach: Position): void {
    const fitted = INTERIORS[door.building];
    if (fitted) {
      this.enterFitted(fitted, door, approach);
      return;
    }
    const r = E.room;
    const { x, z } = door, y = r.elevation;
    const depth = r.depth / 2, width = r.width / 2;
    const exit: BuildingEntrance = { building: door.building, x, y, z: z - depth, nx: 0, nz: 1, width: E.door.w, height: E.door.h };
    const d = emptyMesh();
    addBox(d, x, -r.wall, z, r.width + 2 * r.wall, r.wall, r.depth + 2 * r.wall, 0, r.floor);
    addBox(d, x, r.height, z, r.width + 2 * r.wall, r.wall, r.depth + 2 * r.wall, 0, r.plaster);
    for (const side of [-1, 1]) {
      addBox(d, x + side * (width + r.wall / 2), 0, z, r.wall, r.height, r.depth, 0, r.plaster);
      addBox(d, x, 0, z + side * (depth + r.wall / 2), r.width + 2 * r.wall, r.height, r.wall, 0, r.plaster);
    }
    addSitedEntranceDoor(d, { ...exit, y: 0 }, "F1");
    const mesh = buildMesh("buildingLobby", d, this.material, this.scene, y, true);
    this.room = { meshes: mesh ? [mesh] : [], lights: [], exits: [exit], outside: door, returnTo: approach };
    this.walker.setIndoors(true);
    this.events.emit("indoorsChanged", { indoors: true });
    this.walker.placeAt(x, y, exit.z + r.spawnInset, 0);
  }

  private enterFitted(source: InteriorSource, door: BuildingEntrance, approach: Position): void {
    const built = source.build();
    const y = source.elevation;
    const groups: InteriorLayer[] = [built, ...(built.layers ?? [])];
    const meshes: Mesh[] = [];
    const lights: PointLight[] = [];
    groups.forEach((group, g) => {
      const tag = groups.length > 1 ? `${source.name}${g}` : source.name;
      const own = [
        buildMesh(`${tag}Solid`, group.solid, this.material, this.scene, y, true),
        buildMesh(`${tag}Detail`, group.detail, this.material, this.scene, y, false),
        buildMesh(`${tag}Glass`, group.glass, this.glassMaterial, this.scene, y, true),
        buildMesh(`${tag}Glow`, group.glow, this.glowMaterial, this.scene, y, false),
      ].filter((m): m is Mesh => m !== null);
      meshes.push(...own);
      group.lights.forEach((l, idx) => {
        const pl = new PointLight(`${tag}Light_${idx}`, new Vector3(l.x, l.y, l.z), this.scene);
        pl.diffuse = new Color3(...source.lightColor);
        pl.specular = new Color3(0.25, 0.2, 0.15);
        pl.intensity = l.intensity;
        pl.range = l.range;
        // With several groups each light reaches only its own group's meshes, so every group gets the full light budget.
        if (groups.length > 1) pl.includedOnlyMeshes = own;
        lights.push(pl);
      });
    });

    const arrival = built.spawn(door);
    this.room = { meshes, lights, exits: built.exits, outside: door, returnTo: approach };
    this.walker.setIndoors(true);
    this.events.emit("indoorsChanged", { indoors: true });
    this.walker.placeAt(arrival.x, arrival.y, arrival.z, arrival.yaw);
  }

  private leave(): void {
    const room = this.room!;
    const { x, y, z } = room.returnTo;
    this.room = undefined;
    this.walker.setIndoors(false);
    this.events.emit("indoorsChanged", { indoors: false });
    for (const m of room.meshes) m.dispose();
    for (const l of room.lights) l.dispose();
    this.walker.placeAt(x, y, z, Math.atan2(room.outside.nx, room.outside.nz));
  }

  dispose(): void {
    if (this.room) this.leave();
    this.material.dispose();
    this.glassMaterial.dispose();
    this.glowMaterial.dispose();
    this.setPrompt("");
  }
}
