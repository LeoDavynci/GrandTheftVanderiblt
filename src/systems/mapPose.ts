import type { System } from "../core/game";
import { facingYaw } from "../ui/mapMath";
import type { MapPose } from "../ui/mapView";

/** What the map reads off the player each frame. */
export interface MapPoseSource {
  x: number; z: number;
  /** Heading of the helicopter while aboard, else null. */
  heliYaw: number | null;
  /** Heading of the ride (bike, scooter, car) while on one, else null. */
  rideYaw: number | null;
  /** Facing of the avatar on foot. */
  avatarYaw: number;
  /** Heading of the camera. */
  camYaw: number;
}

/**
 * Where the player is and which way they FACE and which way the camera looks, once per frame, for the minimap, the full map and the route. The walker's own pose yaw is the
 * camera yaw on foot and is not updated while piloting a helicopter, so the arrow cannot use it. Registered before the HUD so the map reads fresh values.
 */
export class MapPoser implements System {
  readonly runWhenPaused = true;
  /** The same object every frame, so readers can hold it. */
  readonly pose: MapPose = { x: 0, z: 0, yaw: 0, camYaw: 0 };

  constructor(private readonly read: () => MapPoseSource) { this.update(); }

  update(): void {
    const s = this.read();
    this.pose.x = s.x; this.pose.z = s.z;
    this.pose.camYaw = s.camYaw;
    this.pose.yaw = facingYaw({ heli: s.heliYaw, ride: s.rideYaw, avatar: s.avatarYaw });
  }
}
