import assert from "node:assert/strict";
import { test } from "node:test";
import { cameraTransform, cellCenter, cellOrigin, sheetLayout } from "./gazette.ts";

test("one panel fills the window at the fit zoom", () => {
  const layout = sheetLayout(1200, 800, 9);
  assert.equal(Math.round(layout.panelWidth * layout.fit), 1200);
  assert.equal(Math.round(layout.panelHeight * layout.fit), 800);
});

test("cells sit in three columns and stay inside the sheet", () => {
  const layout = sheetLayout(390, 844, 9);
  assert.equal(cellOrigin(layout, 0).y, cellOrigin(layout, 2).y);
  assert.ok(cellOrigin(layout, 3).y > cellOrigin(layout, 0).y);
  assert.equal(cellOrigin(layout, 3).x, cellOrigin(layout, 0).x);
  const last = cellOrigin(layout, 8);
  assert.ok(last.x + layout.panelWidth <= layout.width);
  assert.ok(last.y + layout.panelHeight <= layout.height);
});

test("the far zoom shows the whole sheet width", () => {
  const layout = sheetLayout(1440, 900, 9);
  assert.ok(layout.width * layout.far <= 1440 * 1.05);
  assert.ok(layout.far < layout.fit);
});

test("camera transform centers the chosen point", () => {
  const layout = sheetLayout(1000, 600, 9);
  const center = cellCenter(layout, 0);
  assert.equal(cameraTransform(1000, 600, center, 1, 0), `translate(500.0px, 300.0px) rotate(0deg) scale(1.0000) translate(${(-center.x).toFixed(1)}px, ${(-center.y).toFixed(1)}px)`);
});

test("bad sizes fail loudly", () => {
  assert.throws(() => sheetLayout(0, 800, 9), RangeError);
});
