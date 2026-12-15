// Pure: the geometry of the emote wheel. Screen axes: x right, y down, slice 0 at the top, clockwise.

/** The slice the pointer is over, x and y from the wheel's middle, or -1 inside the dead zone. */
export function wheelSlice(x: number, y: number, count: number, deadZone: number): number {
  if (Math.hypot(x, y) < deadZone) return -1;
  const step = (Math.PI * 2) / count;
  return ((Math.round(Math.atan2(x, -y) / step) % count) + count) % count;
}

/** A point at radius r on the bearing a, radians clockwise from the top. */
export const wheelPoint = (r: number, a: number): [number, number] => [r * Math.sin(a), -r * Math.cos(a)];

/** SVG path of one ring slice, leaving the middle open. gap is the angle left between neighbours. */
export function slicePath(i: number, count: number, inner: number, outer: number, gap: number): string {
  const step = (Math.PI * 2) / count, from = (i - 0.5) * step + gap / 2, to = (i + 0.5) * step - gap / 2;
  const at = (r: number, a: number): string => wheelPoint(r, a).map((v) => v.toFixed(2)).join(" ");
  return `M ${at(outer, from)} A ${outer} ${outer} 0 0 1 ${at(outer, to)} L ${at(inner, to)} A ${inner} ${inner} 0 0 0 ${at(inner, from)} Z`;
}
