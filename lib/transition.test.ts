import assert from "node:assert/strict";
import { test } from "node:test";
import { SWITCH_MS, coverAmount, ease, switchKind } from "./transition.ts";

test("habitat and AI pages have their own switch; the rest use the star jump", () => {
  assert.equal(switchKind("/habitat"), "airlock");
  assert.equal(switchKind("/ai"), "pulse");
  assert.equal(switchKind("/electronics"), "boot");
  assert.equal(switchKind("/timeline"), "warp");
  assert.equal(switchKind("/"), "warp");
});

test("the page is fully covered at the handover and fully clear at both ends", () => {
  for (const kind of ["warp", "airlock", "pulse", "boot"] as const) {
    assert.equal(coverAmount("cover", 0, kind), 0);
    assert.equal(coverAmount("cover", SWITCH_MS[kind].cover, kind), 1);
    assert.equal(coverAmount("hold", 50, kind), 1);
    assert.equal(coverAmount("reveal", SWITCH_MS[kind].reveal + 500, kind), 0);
  }
});

test("ease clamps and is monotonic", () => {
  assert.equal(ease(-1), 0);
  assert.equal(ease(2), 1);
  assert.ok(ease(0.3) < ease(0.6));
});

test("every switch stays under about a second and a half", () => {
  for (const t of Object.values(SWITCH_MS)) assert.ok(t.cover + t.reveal <= 1500);
});

test("bad time fails loudly", () => {
  assert.throws(() => coverAmount("cover", Number.NaN, "warp"), RangeError);
});
