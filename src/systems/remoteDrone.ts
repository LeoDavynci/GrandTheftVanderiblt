import type { Mesh, Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { NetDrone } from "../net/protocol";
import type { Avatar } from "../player/avatar";
import { DroneGear, buildDroneGear, type DroneGearSources } from "../player/droneGear";
import { assembleDrone, buildDroneSources, type DroneRig, type DroneSources } from "../world/droneMesh";
import { droneLean } from "./drone";
import { disposeTag, makeNameTag, placeTag } from "./nameTag";
import { droneLabel, droneTagAt } from "./remoteDroneMath";

const D = CONFIG.drone, P = CONFIG.droneNet;

/** The meshes every remote pilot shares: one drone frame and prop, one pair of goggles and radio. Built when the first drone takes off. */
export class DroneKit {
  readonly drone: DroneSources;
  readonly gear: DroneGearSources;
  constructor(scene: Scene) {
    this.drone = buildDroneSources(scene);
    this.gear = buildDroneGear(scene);
  }
}

/** Another player's drone in flight, with the gear they wear to fly it: the quadcopter at its real position with spinning props, a name tag over it, and the goggles and
 * radio on their avatar. All of it exists only while they fly; update(undefined) or dispose() removes it, leaving the shared kit. */
export class RemotePilot {
  private rig: DroneRig | null = null;
  private gear: DroneGear | null = null;
  private tag: Mesh | null = null;
  private last: { x: number; z: number } | null = null; // where the drone was drawn last frame, for its speed
  private v = { x: 0, z: 0 };
  private lean = { pitch: 0, roll: 0 };
  private readonly label: string;

  constructor(private scene: Scene, private kit: () => DroneKit, private avatar: Avatar, private id: number, name: string) {
    this.label = droneLabel(name);
  }

  /** Whether their drone is up now. */
  get flying(): boolean { return this.rig !== null; }

  /** One frame: `drone` is where theirs is drawn now (undefined once they have landed). `hidden`: they are out of sight, inside a helicopter.
   * `wearing`: the pilot stands there flying it, so the goggles and radio show (not while they ride or play as a squirrel with a drone up). */
  update(drone: NetDrone | undefined, dt: number, hidden: boolean, wearing: boolean): void {
    if (!drone) { this.land(); return; }
    if (!this.rig) this.launch();
    const rig = this.rig!;
    rig.root.setEnabled(!hidden);
    this.gear?.setVisible(!hidden && wearing);
    rig.root.position.set(drone.x, drone.y, drone.z);
    rig.root.rotation.y = drone.yaw;
    // The wire carries positions only: take the speed from how far it moved, smoothed, and lean into it as the player's own does.
    if (this.last && dt > 0) {
      const k = 1 - Math.exp(-dt / P.leanTau);
      this.v.x += ((drone.x - this.last.x) / dt - this.v.x) * k;
      this.v.z += ((drone.z - this.last.z) / dt - this.v.z) * k;
    }
    this.last = { x: drone.x, z: drone.z };
    const l = droneLean(this.v.x, this.v.z, drone.yaw), max = (D.tiltDeg * Math.PI) / 180, ease = 1 - Math.exp(-D.tiltEase * dt);
    this.lean.pitch += (l.forward * max - this.lean.pitch) * ease;
    this.lean.roll += (l.right * max - this.lean.roll) * ease;
    rig.tilt.rotation.x = this.lean.pitch;
    rig.tilt.rotation.z = -this.lean.roll;
    rig.props.forEach((p, i) => { p.rotation.y += (i % 2 ? -1 : 1) * D.propSpin * dt; });
    const at = droneTagAt(drone);
    placeTag(this.scene, this.tag!, at.x, at.y, at.z, hidden);
  }

  private launch(): void {
    const kit = this.kit();
    this.rig = assembleDrone(this.scene, kit.drone, `remoteDrone${this.id}`);
    for (const m of this.rig.root.getChildMeshes()) m.layerMask = CONFIG.render.sharedLayerMask;
    this.gear = new DroneGear(kit.gear, this.avatar);
    this.tag = makeNameTag(this.scene, `drone${this.id}`, this.label);
    this.last = null; this.v = { x: 0, z: 0 }; this.lean = { pitch: 0, roll: 0 };
  }

  /** The drone is down or the player is gone: take the drone, its tag and their gear away. Safe to call twice. */
  land(): void {
    this.gear?.dispose();
    this.gear = null;
    this.rig?.root.dispose(false, true); // the frame and prop instances go; the shared sources stay
    this.rig = null;
    if (this.tag) disposeTag(this.tag);
    this.tag = null;
  }

  dispose(): void { this.land(); }
}
