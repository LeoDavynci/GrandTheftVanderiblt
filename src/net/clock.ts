// The time of day everyone in a room sees: it follows the wall clock, so no message is needed and every laptop agrees to within its clock error. No engine imports.
/** Hour of day (0..24) at `nowMs` (epoch ms): the game day repeats every dayMinutes of real time, and startHour is the hour at the epoch. */
export const sharedHour = (nowMs: number, dayMinutes: number, startHour: number): number =>
  (((nowMs / 60000 / dayMinutes) * 24 + startHour) % 24 + 24) % 24;

/** Game hours since the epoch at `nowMs`, not wrapped to a day. The weather schedule reads it, so a room sees the same sky as well as the same sun. */
export const sharedTotalHours = (nowMs: number, dayMinutes: number): number => (nowMs / 60000 / dayMinutes) * 24;
