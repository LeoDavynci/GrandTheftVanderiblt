import { Color3, DynamicTexture, Mesh, MeshBuilder, StandardMaterial, Vector3, type Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";

const N = CONFIG.net;

/** A name plate that always faces the camera: white text with a soft shadow, as big as fits. Starts disabled; see fadeTag. `key` keeps the engine names apart. */
export function makeNameTag(scene: Scene, key: string, text: string): Mesh {
  const w = N.tagWidth, h = w / 4;
  const tex = new DynamicTexture(`tag${key}`, { width: 512, height: 128 }, scene, true);
  tex.hasAlpha = true;
  const ctx = tex.getContext() as CanvasRenderingContext2D;
  ctx.clearRect(0, 0, 512, 128);
  let size = N.tagFont; // as big as fits: long names shrink instead of running off the plate
  for (ctx.font = `bold ${size}px Barlow, sans-serif`; ctx.measureText(text).width > 480 && size > 24; ctx.font = `bold ${size}px Barlow, sans-serif`) size -= 4;
  ctx.textAlign = "center";
  ctx.shadowColor = "rgba(0,0,0,0.75)"; ctx.shadowBlur = 10; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 4; // a soft shadow behind white text, no outline
  ctx.fillStyle = "#fff"; ctx.fillText(text, 256, 64 + size * 0.35);
  tex.update();
  const mat = new StandardMaterial(`tagMat${key}`, scene);
  mat.diffuseTexture = tex; mat.emissiveColor = Color3.White(); mat.disableLighting = true; mat.useAlphaFromDiffuseTexture = true; mat.backFaceCulling = false;
  const m = MeshBuilder.CreatePlane(`tagPlane${key}`, { width: w, height: h }, scene);
  m.material = mat; m.billboardMode = Mesh.BILLBOARDMODE_ALL; m.isPickable = false; m.layerMask = CONFIG.render.sharedLayerMask;
  m.setEnabled(false);
  return m;
}

/** Put a tag at a spot and fade it with the camera's distance: full up close, gone by tagFadeEnd. Hidden outright when `hidden`. */
export function placeTag(scene: Scene, tag: Mesh, x: number, y: number, z: number, hidden = false): void {
  tag.position.set(x, y, z);
  const cam = scene.activeCamera, d = cam ? Vector3.Distance(cam.globalPosition, tag.position) : 0;
  const fade = Math.min(1, Math.max(0, (N.tagFadeEnd - d) / (N.tagFadeEnd - N.tagFadeStart)));
  if (tag.material) tag.material.alpha = fade;
  tag.setEnabled(fade > 0 && !hidden);
}

/** Remove a tag and its texture. */
export function disposeTag(tag: Mesh): void {
  tag.material?.dispose(true, true);
  tag.dispose();
}
