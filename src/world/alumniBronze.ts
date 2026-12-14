import { Color3, Mesh, MeshBuilder, StandardMaterial, Vector3, VertexBuffer, type Scene } from "@babylonjs/core";
import { gridPoint } from "../../shared/grid";
import type { Colliders } from "../props/colliders";
import { terrainSurfaceAt } from "./buildingFacadeGrade";

// IMG_5638-40. The two figures share a rough bronze base in the planting bed.
// Profiles are in metres, with the taller figure leaning towards positive depth.
type Ring = [number, number, number, number];

export function loadAlumniBronze(scene: Scene, heightAt: (x: number, z: number) => number, colliders?: Colliders) {
  const [x, z] = gridPoint(59, -74, 24.6);
  const y = terrainSurfaceAt(heightAt, x, z);
  const pieces: Mesh[] = [];
  function cast(...rings: Ring[]) {
    const path = rings.map(([a, b, c]) => new Vector3(a, b, c));
    const mesh = MeshBuilder.CreateTube("cast", {
      path, radiusFunction: i => rings[i]![3], tessellation: 12, cap: Mesh.CAP_ALL,
    }, scene);
    pieces.push(mesh);
  }
  cast([0, -.12, 0, .36], [0, .38, 0, .33], [0, .54, 0, .45], [0, .61, 0, .46]);
  // Weight on the open stance, shoulders forward, head tilted down.
  cast([0, 1.31, -.17, .12], [0, 1.43, -.18, .18], [0, 1.62, -.16, .13],
    [0, 1.85, -.085, .175], [0, 1.96, .01, .16], [0, 2.02, .075, .085]);
  cast([0, 1.98, .04, .08], [0, 2.08, .12, .078], [0, 2.16, .17, .095],
    [0, 2.25, .126, .13], [0, 2.31, .09, .11], [0, 2.36, .07, .055]);
  for (const s of [-1, 1]) {
    cast([s*.1, 1.45, -.17, .098], [s*.16, 1.31, -.16, .112], [s*.23, 1, -.09, .073],
      [s*.255, .86, -.12, .078], [s*.31, .64, -.11, .05]);
    cast([s*.31,.65,-.15,.06], [s*.32,.647,-.045,.066], [s*.34,.63,.055,.047]);
    cast([s*.07, 1.95, -.02, .105], [s*.192, 1.91, .002, .088], [s*.25, 1.67, .115, .057],
      [s*.236, 1.58, .18, .06], [s*.148, 1.435, .276, .039], [s*.11, 1.37, .31, .047], [s*.075, 1.32, .32, .021]);
  }
  // Smaller figure twists into the hands, with one leg extended.
  cast([-.1,.94,.19,.074],[-.09,1.025,.19,.109],[-.045,1.16,.22,.073],
    [.005,1.295,.235,.107],[.05,1.37,.215,.066],[.077,1.42,.17,.056],
    [.106,1.49,.155,.1],[.106,1.56,.145,.082],[.104,1.59,.14,.04]);
  cast([-.1,1.04,.19,.086],[-.18,.861,.25,.064],[-.24,.67,.24,.04],[-.31,.626,.2,.032]);
  cast([-.049,1.025,.18,.076],[.134,.889,.124,.061],[.09,.704,.099,.042],[.04,.634,.02,.036]);
  for (const s of [-1,1]) cast([s*.065,1.34,.222,.052],[s*.128,1.24,.22,.041],[s*.16,1.44,.256,.032]);

  // Round out the cast joints and the worn lip of the pedestal.
  function oval(a: number, b: number, c: number, width: number, height: number, depth: number) {
    const shape = MeshBuilder.CreateSphere("bronzeDetail", { segments: 6, diameterX: width, diameterY: height, diameterZ: depth }, scene);
    shape.position.set(a, b, c);
    shape.bakeCurrentTransformIntoVertices();
    pieces.push(shape);
  }
  oval(0, .58, 0, .94, .15, .93);
  oval(0, 2.21, .137, .264, .32, .285);
  oval(0, 2.17, .278, .053, .08, .05);
  oval(.1, 1.49, .165, .205, .231, .219);
  oval(-.077, 1.003, .184, .204, .206, .218);
  for (const s of [-1, 1]) {
    oval(s*.17, 1.91, 0, .217, .19, .2);
    oval(s*.111, 1.38, .31, .091, .143, .093);
    oval(s*.33, .672, .025, .144, .102, .183);
    oval(s*.248, 1.67, .116, .118, .138, .125);
  }

  const mesh = Mesh.MergeMeshes(pieces, true, true)!;
  mesh.name = "alumniBronze";
  const pos = mesh.getVerticesData(VertexBuffer.PositionKind)!;
  const colors: number[] = [];
  for (let i = 0; i < pos.length; i += 3) {
    const a = pos[i]!, b = pos[i + 1]!, c = pos[i + 2]!;
    const fleck = Math.sin(55*a + 37*b) * Math.sin(73*c - 29*b);
    const scale = 1 + (b <= .61 ? .052 : .012) * fleck;
    pos[i] = a * scale;
    pos[i + 2] = c * scale;
    const k = .235 + .066 * fleck;
    colors.push(k * .91, k, k * .97, 1);
  }
  mesh.setVerticesData(VertexBuffer.PositionKind, pos);
  mesh.setVerticesData(VertexBuffer.ColorKind, colors);
  mesh.position.set(x, y, z);
  mesh.rotation.y = 239 * Math.PI / 180;
  const mat = new StandardMaterial("weatheredBronze", scene);
  mat.specularColor = new Color3(.39, .39, .36);
  mat.specularPower = 16;
  mesh.material = mat;
  mesh.freezeWorldMatrix();
  colliders?.add({ x, z, y0: y, r: .45, h: 2.36 });
  return mesh;
}
