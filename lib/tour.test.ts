import assert from "node:assert/strict";
import { test } from "node:test";
import { ROOMS } from "../content/rooms.ts";
import { buildTour, stepStart, tourPosition, tourSeconds } from "./tour.ts";

// Intent: the tour visits every room exactly once, in floor order, and its clock can never leave a visitor stuck.

const tour = buildTour(ROOMS);

test("opens on a drawn plan of each floor, then the 3D model, and ends outside", () => {
  assert.deepEqual(tour.slice(0, 4).map((step) => [step.kind, step.floor]), [["plan", 1], ["plan", 2], ["reveal", undefined], ["exploded", undefined]]);
  assert.equal(tour.at(-1)?.kind, "outro");
});

test("visits every room once, floor 1 before floor 2, each after its floor's title step", () => {
  const visited = tour.filter((step) => step.kind === "room").map((step) => step.roomId);
  assert.deepEqual([...visited].sort(), ROOMS.map((room) => room.id).sort());
  assert.equal(new Set(visited).size, visited.length);
  const walk = tour.filter((step) => step.kind !== "plan");
  const floors = walk.filter((step) => step.floor).map((step) => step.floor);
  assert.deepEqual(floors, [...floors].sort());
  for (const floor of [1, 2] as const) {
    const first = walk.findIndex((step) => step.floor === floor);
    assert.equal(walk[first]?.kind, "floor");
    continue;
  }
});

test("runs about a minute, long enough to read and short enough to finish", () => {
  const seconds = tourSeconds(tour);
  assert.ok(seconds > 40 && seconds < 90, `tour is ${seconds} s`);
});

test("the clock maps to the right step at every boundary", () => {
  assert.deepEqual(tourPosition(tour, 0), { index: 0, progress: 0, done: false });
  for (let index = 1; index < tour.length; index++) {
    const start = stepStart(tour, index);
    assert.equal(tourPosition(tour, start - 0.01).index, index - 1);
    assert.equal(tourPosition(tour, start + 0.01).index, index);
  }
});

test("finishes cleanly and survives bad clock values", () => {
  const total = tourSeconds(tour);
  assert.deepEqual(tourPosition(tour, total), { index: tour.length - 1, progress: 1, done: true });
  assert.equal(tourPosition(tour, total * 5).done, true);
  assert.equal(tourPosition(tour, -3).index, 0);
  assert.equal(tourPosition(tour, Number.NaN).done, false);
  assert.equal(tourPosition([], 1).done, true);
});

test("a floor with no rooms gets no plan and no title step", () => {
  const onlyUpstairs = buildTour([{ id: "x", floor: 2, name: "X" }]);
  assert.equal(onlyUpstairs.some((step) => step.floor === 1), false);
});
