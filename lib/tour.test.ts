import assert from "node:assert/strict";
import { test } from "node:test";
import { TOUR_VIEWS } from "../content/tourViews.ts";
import { clampPosition, DWELL, sectionStarts, tourEnd, tourFrame, viewCamera } from "./tour.ts";

// Intent: scrolling can never take the visitor outside the tour, every stop is reachable, and a change of
// room is always one clean fade forward.

const count = TOUR_VIEWS.length;

test("the tour data covers the surface, both floors and the greenhouse, each picture once", () => {
  assert.deepEqual(sectionStarts(TOUR_VIEWS).map((start) => start.section), ["Surface", "Floor 1", "Floor 2", "Greenhouse"]);
  assert.equal(new Set(TOUR_VIEWS.map((view) => view.image)).size, count);
  for (const view of TOUR_VIEWS) assert.match(view.image, /^\/realistic\/pano\/\d\d\.jpg$/);
});

test("the position stays inside the tour whatever scrolling sends", () => {
  assert.equal(clampPosition(-50, count), -1);
  assert.equal(clampPosition(1e9, count), tourEnd(count));
  assert.equal(clampPosition(Number.NaN, count), -1);
  assert.equal(clampPosition(Number.POSITIVE_INFINITY, count), -1);
});

test("the opening card covers the first view, then clears", () => {
  assert.equal(tourFrame(-1, count).intro, 1);
  assert.equal(tourFrame(0, count).intro, 0);
  assert.equal(tourFrame(-0.5, count).index, 0);
});

test("each stop looks around first, then fades to the next, and every stop is reached", () => {
  for (let index = 0; index < count - 1; index++) {
    const looking = tourFrame(index + DWELL / 2, count);
    assert.deepEqual([looking.index, looking.next, looking.blend], [index, index, 0]);
    const moving = tourFrame(index + DWELL + (1 - DWELL) / 2, count);
    assert.deepEqual([moving.index, moving.next], [index, index + 1]);
    assert.ok(moving.blend > 0 && moving.blend < 1);
    assert.equal(tourFrame(index + 1, count).index, index + 1);
  }
});

test("the last stop never fades into a stop that does not exist", () => {
  const end = tourFrame(tourEnd(count) + 5, count);
  assert.deepEqual([end.index, end.next, end.blend], [count - 1, count - 1, 0]);
  assert.deepEqual(tourFrame(3, 0), { index: 0, next: 0, dwell: 0, blend: 0, intro: 1 });
});

test("the camera drifts across the room and moves forward when leaving", () => {
  const view = TOUR_VIEWS[2]!;
  const start = viewCamera(view, 0);
  const end = viewCamera(view, 1);
  assert.ok(Math.abs(end.yaw - start.yaw - view.pan) < 1e-9);
  assert.ok(viewCamera(view, 1, 1).lens < end.lens, "pushing forward narrows the lens");
  assert.ok(viewCamera(view, 0, 0, 1).lens > start.lens, "arriving starts wide and settles");
});
