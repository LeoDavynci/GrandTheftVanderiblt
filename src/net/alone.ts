// Fires once when a player has been alone in a room for a while, so an empty room does not keep a connection (and the server) busy. No engine imports.
export class AloneWatch {
  private timer: ReturnType<typeof setTimeout> | null = null;
  constructor(private ms: number, private onIdle: () => void) {}

  /** Call whenever the answer to "are we alone in the room?" may have changed. Staying alone does not restart the clock. */
  set(alone: boolean): void {
    if (alone && !this.timer) this.timer = setTimeout(() => { this.timer = null; this.onIdle(); }, this.ms);
    else if (!alone && this.timer) { clearTimeout(this.timer); this.timer = null; }
  }
}
