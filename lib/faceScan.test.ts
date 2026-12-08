import assert from "node:assert/strict";
import { test } from "node:test";
import { CREW, SIGNALS } from "../content/faceScan.ts";

test("every reading points at a part of the face the demo explains", () => {
  const regions = new Set(SIGNALS.map((signal) => signal.region));
  for (const member of CREW) for (const reading of member.readings) assert.ok(regions.has(reading.region), `${member.name}: ${reading.label}`);
});

test("a crew member with the camera off has no readings", () => {
  for (const member of CREW) if (!member.cameraOn) assert.equal(member.readings.length, 0);
});

test("the demo never names an emotion or a condition", () => {
  const banned = /\b(sad|angry|depress|anxi|happy|fear|diagnos\w* (as|with))/i;
  for (const member of CREW) {
    for (const text of [member.summary, ...member.response, ...member.readings.map((r) => `${r.label} ${r.value}`)]) assert.equal(banned.test(text), false, text);
  }
});

test("crew ids are unique", () => {
  assert.equal(new Set(CREW.map((member) => member.id)).size, CREW.length);
});
