import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AloneWatch } from "../../src/net/alone";

describe("AloneWatch", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it("fires once after the player has been alone for the whole time", () => {
    const idle = vi.fn(), w = new AloneWatch(60_000, idle);
    w.set(true);
    vi.advanceTimersByTime(59_999);
    expect(idle).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(idle).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(300_000);
    expect(idle).toHaveBeenCalledTimes(1);
  });

  it("is cancelled when someone joins, and starts fresh when they leave", () => {
    const idle = vi.fn(), w = new AloneWatch(60_000, idle);
    w.set(true);
    vi.advanceTimersByTime(50_000);
    w.set(false); // someone arrived
    vi.advanceTimersByTime(120_000);
    expect(idle).not.toHaveBeenCalled();
    w.set(true); // and left again
    vi.advanceTimersByTime(59_000);
    expect(idle).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1_000);
    expect(idle).toHaveBeenCalledTimes(1);
  });

  it("does not restart the clock when told again that we are still alone", () => {
    const idle = vi.fn(), w = new AloneWatch(60_000, idle);
    w.set(true);
    vi.advanceTimersByTime(40_000);
    w.set(true);
    vi.advanceTimersByTime(20_000);
    expect(idle).toHaveBeenCalledTimes(1);
  });
});
