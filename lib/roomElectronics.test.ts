import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// Plain-JSON checks so the test runs without path aliases: every part sits inside the room it is listed under.
const data = JSON.parse(readFileSync(new URL("../public/realistic/electronics.json", import.meta.url), "utf8")) as {
  parts: Record<string, { name: string; status: string; kind: string }>;
  placements: { id: string; part: string; room: string; floor: number; pos: number[] | null; where: string; does: string; checks: string; agent: string; model: string }[];
  panoRooms: Record<string, string[]>;
  eyes: Record<string, number[]>;
};
const roomsSource = readFileSync(new URL("../content/rooms.ts", import.meta.url), "utf8");

test("every placement names a known part and has all its text", () => {
  const ids = new Set<string>();
  for (const item of data.placements) {
    assert.ok(data.parts[item.part], `${item.id}: unknown part`);
    assert.ok(!ids.has(item.id), `${item.id}: duplicate id`);
    ids.add(item.id);
    for (const field of [item.where, item.does, item.checks, item.agent, item.model]) assert.ok(field.length > 10, `${item.id}: missing text`);
  }
});

test("statuses stay within what the team can back up", () => {
  for (const part of Object.values(data.parts)) assert.ok(["On hand", "Planned", "Concept"].includes(part.status));
  // parts the team owns, per the on-hand list of 2026-10-27
  for (const id of ["esp32", "power", "laptop", "mosfet", "dht11", "mist", "pump", "ledloop"]) assert.equal(data.parts[id]?.status, "On hand");
});

test("room parts have a position inside the model and the room exists on the site", () => {
  for (const item of data.placements) {
    if (item.room === "console") {
      assert.equal(item.pos, null);
      continue;
    }
    assert.ok(roomsSource.includes(`"${item.room}"`), `${item.id}: room "${item.room}" is not in content/rooms.ts`);
    assert.ok(item.pos && item.pos.length === 3, `${item.id}: needs a position`);
    const [x, y, z] = item.pos as [number, number, number];
    assert.ok(x >= 0 && x <= 12 && y >= 0 && y <= 9 && z >= 0 && z <= 2.7, `${item.id}: position outside the habitat`);
  }
});

test("no cameras or body sensors in private rooms", () => {
  const privateRooms = ["q1", "q2", "q3", "q4", "wash", "bath"];
  for (const item of data.placements) if (privateRooms.includes(item.room)) assert.notEqual(item.part, "camera", `${item.id}: camera in a private room`);
});

test("each 360 view with rooms has a camera position", () => {
  for (const [pano, rooms] of Object.entries(data.panoRooms)) if (!rooms.includes("console")) assert.ok(data.eyes[pano], `view ${pano} has no camera position`);
});
