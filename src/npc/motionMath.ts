// Pure: how a person's walking pace varies and when they pivot before setting off. No Babylon imports so Vitest can run it.
const TAU = Math.PI * 2;

/** A slow wobble of pace around 1 (never more than amp either way): people dawdle and speed up without meaning to. The same seed gives the same wobble,
 * so a pair walking to the same place (which share a seed) keeps step. */
export function paceDrift(t: number, seed: number, amp: number, hz: number): number {
  return 1 + amp * (0.65 * Math.sin(TAU * hz * t + seed * 2.399963) + 0.35 * Math.sin(TAU * hz * 2.7 * t + seed * 4.1));
}

/** Share of full pace while facing off the way they want to go by diff radians (either side): full pace within thr, none at twice thr. Below that they slow
 * to pivot, so a reversal or a sharp corner becomes a turn on the spot instead of a slide sideways. */
export function facingScale(diff: number, thr: number): number {
  const d = Math.abs(Math.atan2(Math.sin(diff), Math.cos(diff)));
  return d <= thr ? 1 : Math.max(0, 1 - (d - thr) / thr);
}

/** Pace multiplier for someone with somewhere to be while a class change is on: rush is 0..1, urgency 0..1 is how hurried this person is by nature. */
export function hurryMul(rush: number, hurry: number, urgency: number): number {
  return 1 + hurry * Math.min(1, Math.max(0, rush)) * urgency;
}
