import assert from "node:assert/strict";
import { test } from "node:test";
import { HINT_TIMING, hintDue, type HintState } from "./modelHint.ts";

// Intent: the hint helps a visitor who has not used the model yet, and never nags one who is using it.

const base: HintState = { ready: true, inViewSince: 0, pageVisible: true, lastInteraction: null, lastShown: null };
const { settleMs, idleMs } = HINT_TIMING;

test("shows once the model has been on screen for a moment", () => {
  assert.equal(hintDue(settleMs - 1, base), false);
  assert.equal(hintDue(settleMs, base), true);
});

test("never shows while the model is loading, off screen, or in a background tab", () => {
  const later = settleMs + idleMs * 3;
  assert.equal(hintDue(later, { ...base, ready: false }), false);
  assert.equal(hintDue(later, { ...base, inViewSince: null }), false);
  assert.equal(hintDue(later, { ...base, pageVisible: false }), false);
});

test("after it has shown, it waits two quiet minutes before showing again", () => {
  const shown = { ...base, lastShown: 5_000 };
  assert.equal(hintDue(5_000 + idleMs - 1, shown), false);
  assert.equal(hintDue(5_000 + idleMs, shown), true);
});

test("using the model pushes the next hint back", () => {
  const busy = { ...base, lastShown: 5_000, lastInteraction: 100_000 };
  assert.equal(hintDue(5_000 + idleMs, busy), false); // two minutes since the hint, but only 25 s since the last click
  assert.equal(hintDue(100_000 + idleMs, busy), true);
});

test("a visitor who used the model before it was ever shown is not hinted right away", () => {
  assert.equal(hintDue(settleMs + 10, { ...base, lastInteraction: 0 }), false);
});

test("coming back to the model after scrolling away does not reset the quiet time", () => {
  assert.equal(hintDue(60_000 + settleMs, { ...base, inViewSince: 60_000, lastShown: 5_000 }), false);
});
