// Pure layout for Cylinder in a Prism: an open triangular bronze prism around a bronze cylinder, on a round plinth.
// Units are meters, +x east, +z north. Yaw 0 faces north, positive turns clockwise toward east.
export interface SculptureShape {
  x: number; z: number; yaw: number; plinthR: number; plinthH: number;
  prismSide: number; prismWall: number; prismH: number; prismGap: number; cylR: number; cylH: number;
}
export interface Wall { x: number; z: number; yaw: number; length: number }

/** Three walls of an equilateral triangle, centred on the shape. The third wall is shortened to leave a doorway gap. */
export function prismWalls(s: SculptureShape): Wall[] {
  const inR = s.prismSide / (2 * Math.sqrt(3)); // centre to edge midpoint
  const walls: Wall[] = [];
  for (let i = 0; i < 3; i++) {
    const a = (s.yaw * Math.PI) / 180 + (i * 2 * Math.PI) / 3; // heading of the outward normal, clockwise from north
    const open = i === 2;
    const length = open ? s.prismSide - s.prismGap : s.prismSide;
    // The gap sits at one end of the open wall so the cylinder shows from a clear side.
    const shift = open ? s.prismGap / 2 : 0;
    const tx = Math.cos(a), tz = -Math.sin(a); // along the wall
    walls.push({
      x: s.x + Math.sin(a) * inR + tx * shift,
      z: s.z + Math.cos(a) * inR + tz * shift,
      yaw: a, length,
    });
  }
  return walls;
}
