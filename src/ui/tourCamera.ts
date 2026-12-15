import type { TourStop } from "./mapMath";

// Pure helpers for the title screen camera: pull each stop's orbit out and up, and keep the lens clear of the ground.

/** The tour stops with the orbit radius and camera height scaled, so the title view shows more of the campus around each building. */
export const widenStops = (stops: readonly TourStop[], radiusMul: number, heightMul: number): readonly TourStop[] =>
  stops.map((s) => ({ ...s, r: s.r * radiusMul, h: s.h * heightMul }));

/** Camera height that stays at least clearanceM above the ground under it. */
export const clearOfGround = (y: number, groundY: number, clearanceM: number): number => Math.max(y, groundY + clearanceM);
