// Hand-drawn with playzone.html (open it in the dev server). Local meters, +x east, +z north, origin Kirkland Hall.
// Props outside this polygon are not built, so nothing renders where players cannot go.
export const PLAY_ZONE: ReadonlyArray<readonly [number, number]> = [
  [-1370, 680], [-510, 680], [-450, 320], [134, 255], [702, -130], [539, -1176], [-725, -1049], [-1380, 190],
];

export function inPlayZone(x: number, z: number, zone: ReadonlyArray<readonly [number, number]> = PLAY_ZONE): boolean {
  let inside = false;
  for (let i = 0, j = zone.length - 1; i < zone.length; j = i++) {
    const [xi, zi] = zone[i]!, [xj, zj] = zone[j]!;
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
