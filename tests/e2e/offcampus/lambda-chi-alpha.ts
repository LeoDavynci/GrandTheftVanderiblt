import { gridPoint } from "../../../shared/grid";
import type { View } from "../views";

function photo(id: number | string, u: number, w: number, tu: number, tw: number, aim: number, eye = 1.65): View {
  const [x, z] = gridPoint(59.1, u, w);
  const [tx, tz] = gridPoint(59.1, tu, tw);
  return { name: "fit-lambda-chi-" + id, pos: [x, eye, z], target: [tx, aim, tz] };
}

export const LAMBDA_CHI_VIEWS = [
  photo("crest", -286, 73.5, -283.2, 73.5, 5.74, 5.74),
  photo(5824, -294, 89, -284, 81, 3.7),
  photo(5825, -299, 82, -285, 74, 3.6),
  photo(5826, -297, 71, -285, 73, 3.6),
  photo(5827, -295, 60, -284, 68, 3.6),
  photo(5828, -279, 53, -278, 64, 3.6),
  photo(5831, -261, 60, -271, 70, 3.2),
];
