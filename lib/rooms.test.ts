import assert from "node:assert/strict";
import { test } from "node:test";
import { ROOMS, roomAt } from "../content/rooms.ts";

// Intent: clicking a point on a floor must land in the right room, including overlaps and gaps.

test("every room is found at its own label point", () => {
  for (const room of ROOMS) {
    assert.equal(roomAt(room.floor, room.label.x, room.label.y)?.id, room.id, room.id);
  }
});

test("overlaps and misses", () => {
  assert.equal(roomAt(1, 9, 3.0)?.id, "utility", "utility wins over the hall where they overlap");
  assert.equal(roomAt(2, 0.5, 4)?.id, "greenhouse");
  assert.equal(roomAt(2, 6, 0.1), undefined, "outside the upper deck");
  assert.equal(roomAt(1, 13, 4), undefined);
});

test("room ids are unique", () => {
  assert.equal(new Set(ROOMS.map((room) => room.id)).size, ROOMS.length);
});
