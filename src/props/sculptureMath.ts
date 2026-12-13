// IMG_5558. Local right runs along Furman's southwest elevation.
// Keep the seam over the base centre and the two bronze parts flush.
export function sculptureLayout(s: { x: number; z: number; yaw: number; blockWidth: number; cylR: number }) {
  const yaw = s.yaw * Math.PI / 180;
  const along = (d: number) => ({ x: s.x + d * Math.cos(yaw), z: s.z - d * Math.sin(yaw) });
  const seam = s.blockWidth / 2 - s.cylR;
  return { block: along(seam - s.blockWidth / 2), cylinder: along(seam + s.cylR), yaw };
}
