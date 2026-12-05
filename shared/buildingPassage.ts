import type { CoveredPassage, FittedDoor, PassageRecess } from "./buildingSpecs";

export function passageGrade(p: CoveredPassage, u: number): number {
  const along = (u - p.u[0]) / (p.u[1] - p.u[0]);
  return p.floor[0] + (p.floor[1] - p.floor[0]) * along;
}

export function passageDoor(p: CoveredPassage, recess: PassageRecess): FittedDoor {
  const center = (p.w[0] + p.w[1]) / 2;
  return {
    u: recess.u, w: center + recess.side * (p.vault.width / 2 + recess.depth),
    y: passageGrade(p, recess.u), axis: "w", flip: recess.side > 0,
    width: recess.width, height: recess.height, arch: recess.rise, pointed: true, glazed: true,
  };
}
