// Pure movement math. Yaw 0 faces +z (north), positive turns clockwise toward +x (east).
export function moveDir(yaw: number, forward: number, strafe: number): { x: number; z: number } {
  const s = Math.sin(yaw), c = Math.cos(yaw);
  const x = forward * s + strafe * c;
  const z = forward * c - strafe * s;
  const len = Math.hypot(x, z);
  return len > 1 ? { x: x / len, z: z / len } : { x, z }; // diagonals are not faster
}

/** Move `v` toward `target` by at most `maxDelta`. */
export const approach = (v: number, target: number, maxDelta: number): number =>
  v < target ? Math.min(v + maxDelta, target) : Math.max(v - maxDelta, target);

export const jumpSpeed = (height: number, gravity: number): number => Math.sqrt(2 * gravity * height);
