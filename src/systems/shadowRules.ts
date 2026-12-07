// Tree shadows use simple proxies. Draw-only roof detail and distant props stay out of the shadow pass.
const CASTER = /^(buildings_(?![\s\S]*_roofdetail$)|treeShadow_|benchL0_|street_(post|rack_0|shrub_0)|lamp_\w+_0$|avatar(Torso|Arm|Leg)Mesh$)/;
const RECEIVER = /(_terrain$|^paths_|^treeL0_|^coniferL[01]_)/;

export const isShadowCaster = (name: string): boolean => CASTER.test(name);
export const isShadowReceiver = (name: string): boolean =>
  ((CASTER.test(name) || name.endsWith("_roofdetail")) && !/^(avatar|treeShadow_)/.test(name)) || RECEIVER.test(name);
