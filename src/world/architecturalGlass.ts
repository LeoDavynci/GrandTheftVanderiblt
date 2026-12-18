import { ShaderMaterial, type Scene } from "@babylonjs/core";

// Preserve the pane tint and transparency at every angle. World positions
// are used only for distance fog.
const vertexSource = `
precision highp float;
attribute vec3 position;
attribute vec4 color;
attribute vec2 uv;
uniform mat4 worldViewProjection;
varying vec3 p;
varying vec4 pane;
varying vec2 bay;
void main() {
    p = position;
    pane = color;
    bay = uv;
    gl_Position = worldViewProjection * vec4(position, 1.);
}`;

const fragmentSource = `
precision highp float;
varying vec3 p;
varying vec4 pane;
varying vec2 bay;
uniform vec3 eye;
uniform vec3 horizon;
uniform vec2 fogRange;

void main() {
    float day = clamp(length(horizon)*.83,.14,1.);
    // Average very thin MRB IV rails over the screen pixel. Analytic
    // coverage prevents broken and flickering edges from across Garland.
#ifdef WEBGL2
    vec2 px = max(fwidth(bay),vec2(.0001));
#else
    vec2 px = vec2(.04);
#endif
    vec2 edge = abs(fract(bay+.5)-.5);
    vec2 width = vec2(.024,.051);
    vec2 lines = clamp((.5*(width+px)-edge)/px,vec2(0.),min(width/px,vec2(1.)));
    float rail = max(lines.x,lines.y) * step(.5,bay.x);
    vec3 rgb = mix(pane.rgb,vec3(.33,.40,.46),rail) * day;
    float fog = smoothstep(fogRange.x,fogRange.y,length(p-eye));
    gl_FragColor = vec4(mix(rgb,horizon,fog),mix(pane.a,1.,rail));
}`;

export function architecturalGlass(scene: Scene): ShaderMaterial {
  const mat = new ShaderMaterial("architecturalGlass", scene, { vertexSource, fragmentSource }, {
    attributes: ["position", "color", "uv"],
    uniforms: ["worldViewProjection", "eye", "horizon", "fogRange"],
    needAlphaBlending: true,
  });
  mat.backFaceCulling = false;
  mat.onBindObservable.add(() => {
    const effect = mat.getEffect(), camera = scene.activeCamera;
    if (!camera) return;
    effect.setVector3("eye", camera.globalPosition);
    effect.setColor3("horizon", scene.fogColor);
    effect.setFloat2("fogRange", scene.fogStart, scene.fogEnd);
  });
  return mat;
}
