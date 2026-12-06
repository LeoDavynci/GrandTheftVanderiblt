// Trees that landed on paving (survey and lidar positions are a few meters loose) move to the nearest planted ground.
type Test = (x: number, z: number) => boolean;

/** Pure: a trunk not on soft ground moves to the nearest spot within maxMove whose margin is all soft. No such spot leaves it (street trees). */
export function moveOntoLawn<T extends { x: number; z: number }>(trees: readonly T[], soft: Test, margin: number, maxMove: number, step: number): T[] {
  const clear: Test = (x, z) => [[0, 0], [margin, 0], [-margin, 0], [0, margin], [0, -margin]].every(([dx, dz]) => soft(x + dx!, z + dz!));
  return trees.map((t) => {
    if (soft(t.x, t.z)) return t;
    for (let r = step; r <= maxMove; r += step) {
      const n = Math.ceil((2 * Math.PI * r) / step);
      for (let i = 0; i < n; i++) {
        const x = t.x + r * Math.cos((2 * Math.PI * i) / n), z = t.z + r * Math.sin((2 * Math.PI * i) / n);
        if (clear(x, z)) return { ...t, x: +x.toFixed(2), z: +z.toFixed(2) };
      }
    }
    return t;
  });
}
