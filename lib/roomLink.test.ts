import assert from "node:assert/strict";
import { test } from "node:test";
import { ROOMS } from "../content/rooms.ts";
import { floorHref, mapRooms, parseRoomLink, roomHref, shortRoomName } from "./roomLink.ts";

// Intent: a link made for any room opens exactly that room, and a bad or hostile address opens nothing.

test("every room link round-trips to its own room and floor", () => {
  for (const room of ROOMS) {
    const search = new URL(roomHref(room.id), "https://example.test").search;
    assert.deepEqual(parseRoomLink(search), { floor: room.floor, roomId: room.id }, room.id);
  }
});

test("floor links open the floor with no room picked", () => {
  assert.deepEqual(parseRoomLink(new URL(floorHref(1), "https://example.test").search), { floor: 1, roomId: null });
  assert.deepEqual(parseRoomLink("?floor=2"), { floor: 2, roomId: null });
});

test("unknown or malformed addresses are ignored", () => {
  for (const search of ["", "?room=", "?room=attic", "?floor=3", "?floor=1.5", "?room=<script>", "?other=gym"]) assert.equal(parseRoomLink(search), null, search);
});

test("a valid room wins over a floor in the same address", () => {
  assert.deepEqual(parseRoomLink("?floor=1&room=lounge"), { floor: 2, roomId: "lounge" });
});

test("the map offers every room once, except the greenhouse, with a short name", () => {
  const offered = [...mapRooms(1), ...mapRooms(2)];
  assert.equal(offered.length, ROOMS.length - 1);
  assert.ok(!offered.some((room) => room.id === "greenhouse"));
  for (const room of offered) assert.ok(shortRoomName(room).length > 0 && shortRoomName(room).length <= 10, room.id);
});
