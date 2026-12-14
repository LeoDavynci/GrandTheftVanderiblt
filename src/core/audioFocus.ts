// Shared browser tab-focus and visibility tracking for all audio systems.

/** True when the tab is visible and the window has focus (or outside a browser). */
export const tabAudioAllowed = (hidden: boolean, focused: boolean): boolean => !hidden && focused;

/** Current tab-focus state in the browser, defaulting to true in non-DOM test environments. */
export function isTabAudioActive(): boolean {
  if (typeof document === "undefined") return true;
  const focused = typeof document.hasFocus === "function" ? document.hasFocus() : true;
  return tabAudioAllowed(document.hidden, focused);
}

/** Watch visibility and window focus changes and call `onChange` whenever audio playback eligibility flips. */
export function watchTabAudio(onChange: (active: boolean) => void): () => void {
  if (typeof document === "undefined" || typeof window === "undefined") return () => {};
  let prev = isTabAudioActive();
  const sync = (): void => {
    const next = isTabAudioActive();
    if (next === prev) return;
    prev = next;
    onChange(next);
  };
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("focus", sync);
  window.addEventListener("blur", sync);
  return () => {
    document.removeEventListener("visibilitychange", sync);
    window.removeEventListener("focus", sync);
    window.removeEventListener("blur", sync);
  };
}
