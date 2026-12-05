import { Color3, Mesh, type Scene, StandardMaterial, VertexData } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import type { Walker } from "../player/walker";
import { walkingDoor, type BuildingEntrance } from "../world/buildingEntrances";
import { emptyMesh } from "../world/buildingGeometry";
import { addBox } from "../world/buildingParts";
import { addSitedEntranceDoor } from "../world/buildingParts3";

const E = CONFIG.entrances;
type Position = Pick<BuildingEntrance, "x" | "y" | "z">;

interface Lobby {
  mesh: Mesh;
  outside: BuildingEntrance;
  returnTo: Position;
  exit: BuildingEntrance;
}

/** One generated lobby is loaded on demand. Its matching exit returns to the exterior approach. */
export class BuildingAccess implements System {
  private loaded = new Map<string, BuildingEntrance[]>();
  private entrances: BuildingEntrance[] = [];
  private room: Lobby | undefined;
  private prompt = "";
  private readonly material: StandardMaterial;

  constructor(private scene: Scene, private input: Input, private walker: Walker, private events: EventBus) {
    this.material = new StandardMaterial("buildingLobby", scene);
    this.material.diffuseColor = Color3.White();
    this.material.emissiveColor = new Color3(0.22, 0.21, 0.18);
    this.material.specularColor = Color3.Black();
    this.material.fogEnabled = false;
  }

  setChunk(key: string, entrances: BuildingEntrance[]): void {
    if (entrances.length) this.loaded.set(key, entrances);
    else this.loaded.delete(key);
    this.entrances = [...this.loaded.values()].flat();
  }

  update(): void {
    const pressed = this.input.pressed(E.interaction.key);
    const pose = this.walker.pose;
    const target = this.walker.enabled && !this.walker.riding && !this.walker.flying
      ? walkingDoor(this.room ? [this.room.exit] : this.entrances, pose) : undefined;
    if (target && pressed) {
      if (this.room) this.leave();
      else if (target.travel) {
        const { x, y, z, yaw } = target.travel;
        this.walker.placeAt(x, y, z, yaw);
      } else this.enter(target, pose);
      this.setPrompt("");
      return;
    }
    this.setPrompt(target ? `B  ${this.room ? "Exit building" : target.travel?.prompt ?? `Enter ${target.name ?? "building"}`}` : "");
  }

  private setPrompt(text: string): void {
    if (text === this.prompt) return;
    this.prompt = text;
    this.events.emit("doorPrompt", { text });
  }

  private enter(door: BuildingEntrance, approach: Position): void {
    const r = E.room;
    const { x, z } = door, y = r.elevation;
    const depth = r.depth / 2, width = r.width / 2;
    const exit: BuildingEntrance = { building: door.building, x, y, z: z - depth, nx: 0, nz: 1, width: E.door.w, height: E.door.h };
    const d = emptyMesh();
    addBox(d, x, y - r.wall, z, r.width + 2 * r.wall, r.wall, r.depth + 2 * r.wall, 0, r.floor);
    addBox(d, x, y + r.height, z, r.width + 2 * r.wall, r.wall, r.depth + 2 * r.wall, 0, r.plaster);
    for (const side of [-1, 1]) {
      addBox(d, x + side * (width + r.wall / 2), y, z, r.wall, r.height, r.depth, 0, r.plaster);
      addBox(d, x, y, z + side * (depth + r.wall / 2), r.width + 2 * r.wall, r.height, r.wall, 0, r.plaster);
    }
    addSitedEntranceDoor(d, exit, "F1");
    const mesh = new Mesh("buildingLobby", this.scene);
    const vertices = new VertexData();
    vertices.positions = d.positions;
    vertices.normals = d.normals;
    vertices.colors = d.colors;
    vertices.uvs = d.uvs;
    vertices.indices = d.indices;
    vertices.applyToMesh(mesh);
    mesh.checkCollisions = true;
    mesh.material = this.material;
    mesh.freezeWorldMatrix();
    this.room = { mesh, exit, outside: door, returnTo: approach };
    this.walker.indoors = true;
    this.walker.placeAt(x, y, exit.z + r.spawnInset, 0);
  }

  private leave(): void {
    const room = this.room!;
    const { x, y, z } = room.returnTo;
    this.room = undefined;
    this.walker.indoors = false;
    room.mesh.dispose();
    this.walker.placeAt(x, y, z, Math.atan2(room.outside.nx, room.outside.nz));
  }

  dispose(): void {
    if (this.room) this.leave();
    this.material.dispose();
    this.setPrompt("");
  }
}
