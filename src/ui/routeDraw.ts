import type { Pt } from "../systems/routeMath";

/** Strokes the route line twice, a darker wider pass first, so the gold reads on any background. `to` maps a world point to the canvas; widths are in canvas units. */
export function strokeRoute(g: CanvasRenderingContext2D, pts: readonly Pt[], to: (x: number, z: number) => [number, number], width: number, outline: number, color: string, outlineColor: string): void {
  if (pts.length < 2) return;
  g.save();
  g.lineJoin = g.lineCap = "round";
  g.beginPath();
  pts.forEach((p, i) => { const [x, y] = to(p[0], p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); });
  g.lineWidth = width + outline * 2; g.strokeStyle = outlineColor; g.stroke();
  g.lineWidth = width; g.strokeStyle = color; g.stroke();
  const [sx, sy] = to(pts[0]![0], pts[0]![1]); // the start nub at the player
  g.beginPath(); g.arc(sx, sy, width * 0.9, 0, Math.PI * 2);
  g.fillStyle = color; g.fill(); g.lineWidth = outline; g.strokeStyle = outlineColor; g.stroke();
  g.restore();
}
