import { Matrix, Mesh, Quaternion, Vector3, VertexBuffer, VertexData, type Material } from "@babylonjs/core";
import { buildingFragments } from "../world/buildingFragments";

/** Build reusable, centered pieces in the source mesh's local coordinates. */
export function fragmentTemplates(source: Mesh, span: number, material: Material | null): { mesh: Mesh; pivot: Vector3 }[] {
  const positions = Array.from(source.getVerticesData(VertexBuffer.PositionKind) ?? []);
  const geometry = {
    positions,
    indices: Array.from(source.getIndices() ?? []),
    normals: Array.from(source.getVerticesData(VertexBuffer.NormalKind) ?? []),
    uvs: Array.from(source.getVerticesData(VertexBuffer.UVKind) ?? new Float32Array(positions.length / 3 * 2)),
    colors: Array.from(source.getVerticesData(VertexBuffer.ColorKind) ?? []),
  };
  return buildingFragments(geometry, span).map((part) => {
    const mesh = new Mesh(`${source.name}_breakTemplate`, source.getScene());
    mesh.setEnabled(false);
    const data: VertexData = Object.assign(new VertexData(), part);
    if (!part.colors.length) data.colors = null;
    data.applyToMesh(mesh);
    const pivot = mesh.getBoundingInfo().boundingBox.center.clone();
    mesh.bakeTransformIntoVertices(Matrix.Translation(-pivot.x, -pivot.y, -pivot.z));
    mesh.material = material;
    mesh.isPickable = false;
    return { mesh, pivot };
  });
}

export function spawnInstanceFragments(templates: ReturnType<typeof fragmentTemplates>, transform: Matrix, emit: (mesh: Mesh) => void): void {
  const rotation = Quaternion.Identity(), scale = Vector3.One();
  transform.decompose(scale, rotation);
  for (const { mesh, pivot } of templates) {
    const piece = mesh.clone(mesh.name.replace("_breakTemplate", "_meteorPiece"), null, true);
    piece.setEnabled(true);
    Vector3.TransformCoordinatesToRef(pivot, transform, piece.position);
    piece.scaling.copyFrom(scale);
    piece.rotation.copyFrom(rotation.toEulerAngles());
    emit(piece);
  }
}
