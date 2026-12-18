import type { houseDetails } from "./houseDetails";

export function pongTable(
  { box, beam }: Pick<ReturnType<typeof houseDetails>, "box" | "beam">,
  px: number,
  pz: number,
  floor: number,
) {
  const top = floor + 0.76;
  box(px, pz, top - 0.065, 0.84, 2.44, 0.065, "recTurf");
  box(px, pz, top, 0.8, 0.028, 0.007, "white");
  for (const side of [-1, 1]) {
    box(px + side * 0.399, pz, top, 0.027, 2.44, 0.009, "white");
    box(px, pz + side * 1.2, top, 0.8, 0.027, 0.009, "white");
    for (const x of [-0.31, 0.31])
      beam(
        [px + x, pz + side * 1.01, floor],
        [px + x, pz + side * 0.64, top - 0.06],
        0.052,
      );
    for (let row = 0; row < 4; row++)
      for (let j = 0; j <= row; j++) {
        const x = px + (j - row / 2) * 0.139,
          z = pz + side * (0.708 + row * 0.131);
        for (const turn of [0, 45]) {
          box(x, z, top, 0.077, 0.077, 0.069, "cupRed", turn);
          box(x, z, top + 0.067, 0.091, 0.091, 0.052, "cupRed", turn);
          box(x, z, top + 0.119, 0.097, 0.097, 0.012, "white", turn);
          box(x, z, top + 0.131, 0.074, 0.074, 0.005, "cupRed", turn);
        }
      }
  }
  for (const x of [-0.12, 0.08])
    box(px + x, pz + x * 2, top + 0.008, 0.046, 0.046, 0.046, "white");
}
