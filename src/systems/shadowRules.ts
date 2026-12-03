// Which meshes join the sun shadow map, by name. Far LODs (L2, rack_1, lamp_*_1) stay out to save shadow draws.
const CASTER = /^(buildings_|treeL[01]_|coniferL[01]_|benchL0_|street_(post|rack_0|blob)|lamp_\w+_0$|avatar(Torso|Arm|Leg)Mesh$)/;
const RECEIVER = /(_terrain$|^paths_)/;

export const isShadowCaster = (name: string): boolean => CASTER.test(name);
/** Casters receive too (buildings shade each other). Avatar parts are excluded to avoid self-shadow acne. */
export const isShadowReceiver = (name: string): boolean => (CASTER.test(name) && !name.startsWith("avatar")) || RECEIVER.test(name);
