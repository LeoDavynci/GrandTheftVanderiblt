// Hand-traced wall ends miss their corners by a few pixels. Snap each end onto the crossing wall it nearly meets,
// and report that wall's thickness so the end can stop inside it instead of poking out the far side.

export interface WallLine { dir: "x" | "y"; at: number; from: number; to: number; t: number }

export function snapWalls<T extends WallLine>(lines: readonly T[], tolerance: number): (T & { meetFrom?: number; meetTo?: number })[] {
  return lines.map((line) => {
    const snap = (end: number): [number, number | undefined] => {
      let best = end, gap = tolerance, thick: number | undefined;
      for (const p of lines) {
        if (p.dir === line.dir || line.at < p.from - tolerance || line.at > p.to + tolerance) continue;
        const d = Math.abs(p.at - end);
        if (d > gap) continue;
        thick = p.at === best && thick !== undefined ? Math.max(thick, p.t) : p.t;
        best = p.at;
        gap = d;
      }
      return [best, thick];
    };
    const [from, meetFrom] = snap(line.from), [to, meetTo] = snap(line.to);
    return { ...line, from, to, meetFrom, meetTo };
  });
}
