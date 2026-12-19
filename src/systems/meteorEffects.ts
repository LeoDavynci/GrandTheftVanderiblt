export function debrisHeight(start: number, ground: number, lift: number, gravity: number, age: number): number {
  return Math.max(ground, start + lift * age - gravity * age * age / 2);
}

/** Bias launch directions away from impact and choose independent tumble axes. */
export function scatter(direction: number, speed: number, lift: number, random = Math.random) {
  const angle = direction + (random() - 0.5) * Math.PI * 0.8;
  const horizontal = speed * (0.3 + random() * 0.7);
  const spin: [number, number, number] = [2 * random() - 1, 2 * random() - 1, 2 * random() - 1];
  return { x: Math.cos(angle) * horizontal, y: lift * (0.25 + random() * 0.75), z: Math.sin(angle) * horizontal, spin };
}

export function approachShake(progress: number, proximity: number, minimum: number, maximum: number): number {
  return proximity * (minimum + (maximum - minimum) * progress ** 2);
}
