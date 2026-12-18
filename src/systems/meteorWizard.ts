import { Color3, MeshBuilder, Quaternion, StandardMaterial, TransformNode, type Mesh, type Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { Walker } from "../player/walker";

export class MeteorWizard {
  private readonly hat: TransformNode;
  private readonly wand: TransformNode;
  private readonly view: TransformNode;
  private readonly cloth: StandardMaterial;
  private readonly wood: StandardMaterial;
  private readonly skin: StandardMaterial;

  constructor(scene: Scene, private walker: Walker, flame: StandardMaterial) {
    const c = CONFIG.meteor.wizard;
    this.cloth = new StandardMaterial("wizardCloth", scene);
    this.cloth.diffuseColor = new Color3(0.23, 0.11, 0.40);
    this.wood = new StandardMaterial("wizardWandWood", scene);
    this.wood.diffuseColor = new Color3(0.34, 0.17, 0.075);
    this.skin = new StandardMaterial("wizardHandSkin", scene);

    this.hat = new TransformNode("wizardHat", scene);
    this.wand = new TransformNode("wizardWand", scene);
    this.view = new TransformNode("wizardFirstPerson", scene);
    this.view.parent = walker.camera;
    this.view.position.set(...c.view);
    const attach = (mesh: Mesh, node: TransformNode, material: StandardMaterial, x: number, y: number, z = 0) => {
      mesh.parent = node;
      mesh.material = material;
      mesh.isPickable = false;
      mesh.position.set(x, y, z);
      return mesh;
    };
    attach(MeshBuilder.CreateCylinder("wizardBrim", { diameter: c.brim, height: c.brimThickness }, scene), this.hat, this.cloth, 0, c.hatY);
    attach(MeshBuilder.CreateCylinder("wizardCrown", { diameterBottom: c.brim * 0.68, diameterTop: 0, height: c.crown }, scene), this.hat, this.cloth, 0, c.hatY + (c.brimThickness + c.crown) / 2 - c.brimThickness * 0.25);
    const tip = c.staff / 2;
    attach(MeshBuilder.CreateCylinder("wizardStaff", { diameterBottom: c.hand * 0.46, diameterTop: c.hand * 0.21, height: c.staff }, scene), this.wand, this.wood, 0, 0).rotation.x = Math.PI / 2 - c.staffTilt;
    attach(MeshBuilder.CreateIcoSphere("wizardWandFlame", { radius: c.orb * 0.35 }, scene), this.wand, flame, 0, tip * Math.sin(c.staffTilt), tip * Math.cos(c.staffTilt));
    attach(MeshBuilder.CreateBox("wizardSleeve", { width: c.hand, height: c.hand, depth: c.hand * 2.4 }, scene), this.view, this.cloth, 0, -c.hand * 0.8, -c.hand * 0.4).rotation.x = -0.45;
    attach(MeshBuilder.CreateSphere("wizardPalm", { diameter: c.hand }, scene), this.view, this.skin, 0, -c.hand * 0.25);
    attach(MeshBuilder.CreateIcoSphere("wizardFireball", { radius: c.orb / 2, subdivisions: 2 }, scene), this.view, flame, 0, c.orb * 0.36);
    this.update(false);
  }

  update(active: boolean): void {
    const first = active && this.walker.inFirstPerson;
    const third = active && !first && this.walker.meteorRig.head.isEnabled();
    const rig = this.walker.meteorRig;
    if (first) this.skin.diffuseColor.set(...rig.skin);
    if (third) {
      rig.head.computeWorldMatrix(true).decompose(this.hat.scaling, this.hat.rotationQuaternion ??= Quaternion.Identity(), this.hat.position);
      rig.hand.computeWorldMatrix(true).decompose(this.wand.scaling, this.wand.rotationQuaternion ??= Quaternion.Identity(), this.wand.position);
    }
    this.hat.setEnabled(third);
    this.wand.setEnabled(third);
    this.view.setEnabled(first);
  }

  dispose(): void {
    this.hat.dispose(); this.wand.dispose(); this.view.dispose();
    this.cloth.dispose(); this.wood.dispose(); this.skin.dispose();
  }
}
