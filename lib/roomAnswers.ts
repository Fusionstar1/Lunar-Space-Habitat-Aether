import type { Room } from "../content/rooms.ts";

/**
 * Answers about a room without any AI: used when the chat has no API key,
 * and as the fallback when the AI call fails. Pure, so it is unit tested.
 */

export const SUGGESTED_QUESTIONS: readonly string[] = ["What is this room for?", "Why is it placed here?", "What does the agent do here?", "What is still unsolved?"];

/** Everything we know about a room as plain text. This is the only context the AI gets. */
export function buildRoomFacts(room: Room): string {
  const lines = [
    `Room: ${room.name} (floor ${room.floor}, ${room.area})`,
    `Purpose: ${room.purpose}`,
    `Why it is designed this way: ${room.design}`,
    `What is in it: ${room.features.join("; ")}`,
    `A normal day: ${room.dayToDay}`,
    room.monitors ? `What the Aether agent monitors here (planned): ${room.monitors}` : "The Aether agent has no planned behavior specific to this room.",
    room.adapts ? `What the Aether agent adapts here (planned): ${room.adapts}` : "",
    room.parts ? `Electronics: ${room.parts.map((part) => `${part.name} (${part.status.toLowerCase()})`).join("; ")}` : "Electronics: none placed in this room.",
    room.note ? `Open issues and notes: ${room.note}` : "",
  ];
  return lines.filter(Boolean).join("\n");
}

const TOPICS: readonly { pattern: RegExp; answer: (room: Room) => string }[] = [
  { pattern: /\b(unsolved|open|issue|problem|risk|not (done|decided|designed)|missing|todo|still)\b/, answer: (room) => room.note ?? `We have no open questions recorded for the ${room.name.toLowerCase()}.` },
  {
    pattern: /\b(part|parts|electronic|electronics|wire|wiring|led|pin|gpio|hardware|esp32|speaker)\b/,
    answer: (room) => (room.parts ? `Electronics here: ${room.parts.map((part) => `${part.name} (${part.status.toLowerCase()})`).join(", ")}.` : "No electronics are placed in this room in our model."),
  },
  {
    pattern: /\b(agent|ai|monitor|monitors|adapt|adapts|learn|learns|sensor|sense|automatic)\b/,
    answer: (room) => (room.monitors && room.adapts ? `It monitors: ${room.monitors} It adapts: ${room.adapts} This is planned behavior; the agent is not built yet.` : "The agent has no planned behavior specific to this room."),
  },
  { pattern: /\b(why|where|placed|place|location|located|position|design|designed|shape|layout)\b/, answer: (room) => room.design },
  { pattern: /\b(big|size|area|large|small|square|meters?|m2)\b/, answer: (room) => `The ${room.name.toLowerCase()} is ${room.area}. Areas are rounded and have not been checked against NASA guidance.` },
  { pattern: /\b(inside|furniture|equipment|contain|contains|items?|stuff|have|has)\b/, answer: (room) => `In the room: ${room.features.join("; ")}.` },
  { pattern: /\b(day|daily|use|used|routine|when|who)\b/, answer: (room) => room.dayToDay },
];

export function answerFromNotes(room: Room, question: string): string {
  const text = question.toLowerCase();
  const topic = TOPICS.find((candidate) => candidate.pattern.test(text));
  return topic ? topic.answer(room) : `${room.purpose} ${room.design}`;
}
