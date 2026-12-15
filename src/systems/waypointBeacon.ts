import { Color3, Constants, Mesh, MeshBuilder, StandardMaterial, VertexBuffer, type Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import type { Waypoints } from "./waypoint";

const W = CONFIG.ui.waypoint;

/** A tall translucent light pillar at the waypoint: one open cylinder, additive and unlit, bright at the base and fading out toward the top. One draw call, visible through the fog from across the campus. */
export class WaypointBeacon implements System {
  private readonly mesh: Mesh;

  constructor(scene: Scene, private readonly waypoints: Waypoints, private readonly groundAt: (x: number, z: number) => number, private readonly visible: () => boolean = () => true) {
    const m = MeshBuilder.CreateCylinder("waypointBeacon", { height: W.beaconHeightM, diameter: W.beaconRadiusM * 2, tessellation: 20, cap: Mesh.NO_CAP, updatable: false }, scene);
    const count = m.getTotalVertices(), pos = m.getVerticesData("position")!, colors = new Float32Array(count * 4), [r, g, b] = W.beaconColor;
    for (let i = 0; i < count; i++) {
      const t = pos[i * 3 + 1]! / W.beaconHeightM + 0.5; // 0 at the foot, 1 at the top
      colors.set([r, g, b, 0.85 * (1 - t) ** 1.6 + 0.04], i * 4);
    }
    m.setVerticesData(VertexBuffer.ColorKind, colors);
    m.hasVertexAlpha = true;
    m.useVertexColors = true;
    const mat = new StandardMaterial("waypointBeaconMat", scene);
    mat.disableLighting = true;
    mat.emissiveColor = new Color3(1, 1, 1); // the vertex color tints it
    mat.alphaMode = Constants.ALPHA_ADD;
    mat.backFaceCulling = false;
    mat.fogEnabled = false;
    mat.disableDepthWrite = true;
    m.material = mat;
    m.isPickable = false;
    m.checkCollisions = false;
    m.alwaysSelectAsActiveMesh = true; // tall and thin: never cull it by its box
    m.receiveShadows = false;
    m.setEnabled(false);
    this.mesh = m;
  }

  update(): void {
    const w = this.waypoints.current, show = !!w && this.visible();
    if (this.mesh.isEnabled() !== show) this.mesh.setEnabled(show);
    if (!w || !show) return;
    this.mesh.position.set(w.x, this.groundAt(w.x, w.z) + W.beaconHeightM / 2 - 2, w.z); // the foot sits a little under the ground
  }

  dispose(): void { this.mesh.dispose(false, true); }
}
