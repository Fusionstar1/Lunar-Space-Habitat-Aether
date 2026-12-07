import assert from "node:assert/strict";
import { test } from "node:test";
import { ROOMS } from "../content/rooms.ts";
import { answerFromNotes, buildRoomFacts, SUGGESTED_QUESTIONS } from "./roomAnswers.ts";

// Intent: the no-AI answers must route a question to the right part of the room's notes.

const gym = ROOMS.find((room) => room.id === "gym")!;
const stair = ROOMS.find((room) => room.id === "stair")!;

test("questions route to the matching notes", () => {
  assert.equal(answerFromNotes(gym, "Why is it placed here?"), gym.design);
  assert.match(answerFromNotes(gym, "What does the agent do here?"), /monitors.*adapts/is);
  assert.match(answerFromNotes(gym, "What parts are in here?"), /Pulse sensor \(planned\)/);
  assert.match(answerFromNotes(gym, "what is inside"), /Treadmill/);
  assert.equal(answerFromNotes(gym, "What is still unsolved?"), gym.note);
  assert.match(answerFromNotes(stair, "does the AI do anything"), /no planned behavior/);
  assert.match(answerFromNotes(gym, "tell me something"), /exercise/i);
});

test("every room answers every suggested question with text", () => {
  for (const room of ROOMS) {
    assert.ok(buildRoomFacts(room).includes(room.name));
    for (const question of SUGGESTED_QUESTIONS) assert.ok(answerFromNotes(room, question).length > 20, `${room.id}: ${question}`);
  }
});
