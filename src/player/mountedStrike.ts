export const MOUNTED_SLAP = 4;
export const MOUNTED_KICK = 5;

export const MOUNTED_STRIKES = ["slapLeft", "slapRight", "kickLeft", "kickRight"] as const;
export type MountedStrike = typeof MOUNTED_STRIKES[number];

export interface MountedAction {
  kind: MountedStrike;
  elapsed: number;
}

export function mountedStrike(kind: "slap" | "kick", heading: number, cameraYaw: number): MountedStrike {
  const left = Math.sin(cameraYaw - heading) < 0;
  return kind === "slap" ? (left ? "slapLeft" : "slapRight") : (left ? "kickLeft" : "kickRight");
}

export const strikeSide = (kind: MountedStrike): 1 | -1 => kind.endsWith("Right") ? 1 : -1;
export const strikeIsKick = (kind: MountedStrike): boolean => kind.startsWith("kick");
export const isMountedHit = (move: number): boolean => move === MOUNTED_SLAP || move === MOUNTED_KICK;
export const isSlapHit = (move: number): boolean => move === 2 || move === MOUNTED_SLAP;
