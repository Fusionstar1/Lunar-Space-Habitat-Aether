/**
 * When to show the "Click the model" hint on the Habitat page.
 *
 * The hint shows once the model has been on screen for a moment, stays a few seconds, then fades.
 * After that it only comes back when the visitor has left the model alone for two minutes
 * (no click, drag, zoom or button press) and the model is on screen in a visible tab.
 * Kept pure so the timing rules can be tested without a browser.
 */
export const HINT_TIMING = {
  /** how long the model must be on screen before the first hint */
  settleMs: 1_200,
  /** how long the hint stays up */
  showForMs: 6_000,
  /** quiet time (no interaction, no hint) before the hint comes back */
  idleMs: 120_000,
} as const;

export interface HintState {
  /** model loaded and drawn */
  ready: boolean;
  /** when the model last came on screen, or null while it is off screen */
  inViewSince: number | null;
  /** the browser tab is in front */
  pageVisible: boolean;
  /** last click, drag, zoom or button press on the model, or null if none yet */
  lastInteraction: number | null;
  /** when the hint was last shown, or null if never */
  lastShown: number | null;
}

export function hintDue(now: number, state: HintState, timing: typeof HINT_TIMING = HINT_TIMING): boolean {
  if (!state.ready || !state.pageVisible || state.inViewSince === null) return false;
  if (now - state.inViewSince < timing.settleMs) return false;
  const marks = [state.lastInteraction, state.lastShown].filter((mark): mark is number => mark !== null);
  if (marks.length === 0) return true; // first visit to the model
  return now - Math.max(...marks) >= timing.idleMs;
}
