import { toGrid } from "./grid";

// Same local survey as the clubhouse. The collision hull rides at the surface,
// with the swimmer's hip and limbs below it. Ease upright across the last step.
export const pool = { grid: 6.5, north: -950, east: 560, left: 16.53, right: 30.57, back: -41.27, front: -31.33,
  base: 15.96, bottom: .22, thickness: .028 } as const;
export const waterY = pool.base + pool.bottom + pool.thickness;

export function immersion(x: number, feet: number, z: number): number {
  if (Math.abs(feet - waterY) > .18) return 0;
  const [u,w] = toGrid(pool.grid,x,z);
  const a = u-pool.north, b = w-pool.east;
  const edge = Math.min(a-pool.left,pool.right-a,b-pool.back,pool.front-b);
  return Math.max(0,Math.min(1,edge/.78));
}
