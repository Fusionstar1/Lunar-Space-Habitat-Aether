import assert from "node:assert/strict";
import { test } from "node:test";
import { AD_RECT, FOOT_RECT, MAST_RECT, SHEET_UNITS, STORY_RECTS, cameraTransform, sheetLayout, storyCamera, type Rect } from "./gazette.ts";

const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test("every box sits on the sheet and none overlap", () => {
  const boxes = [MAST_RECT, ...STORY_RECTS, AD_RECT, FOOT_RECT];
  for (const box of boxes) {
    assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.w <= SHEET_UNITS.width && box.y + box.h <= SHEET_UNITS.height);
  }
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => assert.equal(overlaps(a, b), false)));
});

test("there is one story box per site page", () => {
  assert.equal(STORY_RECTS.length, 7);
});

test("on a wide window a story fits whole in view", () => {
  const layout = sheetLayout(1280, 800);
  for (const rect of STORY_RECTS) {
    const camera = storyCamera(layout, 1280, 800, rect);
    assert.ok(rect.w * layout.unit * camera.zoom <= 1280);
    assert.ok(rect.h * layout.unit * camera.zoom <= 800);
    assert.ok(camera.zoom > layout.far);
  }
});

test("on a phone the camera rests on the story's top-left corner", () => {
  const layout = sheetLayout(390, 844);
  const lead = STORY_RECTS[0];
  assert.ok(lead);
  const camera = storyCamera(layout, 390, 844, lead);
  const left = camera.center.x - 390 / (2 * camera.zoom);
  assert.ok(Math.abs(left - lead.x * layout.unit) < 0.01);
  assert.ok(camera.zoom > layout.far);
});

test("camera transform centers the chosen point", () => {
  assert.equal(cameraTransform(1000, 600, { x: 40, y: 20 }, 1, 0), "translate(500.0px, 300.0px) rotate(0deg) scale(1.0000) translate(-40.0px, -20.0px)");
});

test("bad sizes fail loudly", () => {
  assert.throws(() => sheetLayout(0, 800), RangeError);
});
