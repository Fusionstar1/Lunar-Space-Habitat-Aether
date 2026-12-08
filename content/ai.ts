import type { Status } from "./site";

export interface AgentPart {
  part: string;
  job: string;
}

export const AGENT_PARTS: readonly AgentPart[] = [
  { part: "Brain", job: "A language model running on a laptop with no internet. It runs the daily check-in, reasons about what it sees and explains each action." },
  { part: "Learner", job: "Learns each astronaut’s preferences from the times they override the habitat by hand, and keeps a personal baseline for each person." },
  { part: "Memory", job: "One profile file per astronaut, kept on the laptop." },
  { part: "Tools", job: "The only things the agent can do: read the sensors, set lights, set air, set sound, purge the airlock, open or close the night shell. Every call is range-checked and logged." },
  { part: "Safety", job: "The ESP32 keeps its own limits (mist burst time, LED brightness) no matter what the AI asks for." },
];

export const BUILD_ORDER: readonly string[] = [
  "Link the ESP32 to a Python program on the laptop (USB serial, one JSON line at a time).",
  "Add the learner.",
  "Add the agent brain.",
];

export interface Iteration {
  step: string;
  name: string;
  status: Status | "Tested on data";
  note: string;
}

export const ITERATIONS: readonly Iteration[] = [
  { step: "01", name: "Offline classifier", status: "Tested on data", note: "Random Forest on simulated data, 0.83 accuracy." },
  { step: "02", name: "Rule-based states", status: "Designed", note: "Normal, Elevated, Recovery and Alert states with hold times. Never wired." },
  { step: "03", name: "Online learner", status: "Designed", note: "Learns per astronaut as the habitat is used." },
  { step: "04", name: "Aether agent", status: "In progress", note: "Our own agent that runs the house." },
];

export interface ModelResult {
  model: string;
  accuracy: string;
  f1: string;
  precision: string;
  recall: string;
  biased: string;
}

export const MODEL_RESULTS: readonly ModelResult[] = [
  { model: "Random Forest", accuracy: "0.83", f1: "0.83", precision: "0.84", recall: "0.83", biased: "0.54" },
  { model: "Logistic Regression", accuracy: "0.82", f1: "0.81", precision: "0.83", recall: "0.82", biased: "0.52" },
  { model: "SVM (RBF)", accuracy: "0.76", f1: "0.74", precision: "0.75", recall: "0.76", biased: "0.51" },
];

export const FEATURE_IMPORTANCE: readonly { feature: string; share: string }[] = [
  { feature: "Check-in sentiment", share: "57%" },
  { feature: "Biometric stress index", share: "35%" },
  { feature: "Personality encoding", share: "4%" },
  { feature: "Job function", share: "4%" },
];

export const SOUND_POINTS: readonly string[] = [
  "Speakers in every room.",
  "Ventilation and machine noise is covered with tuned tones so it reads as one steady, calm hum.",
  "At night each astronaut gets their own sleep sounds.",
  "The tone set is chakra-inspired. This is our team’s research focus, and it still has to be tested.",
  "Sound is one of the agent’s tools, so it is learned per person like the lights.",
  "Every room can be adjusted by hand: scene, volume, or off.",
];

export const HABITAT_SYSTEMS: readonly { name: string; text: string }[] = [
  { name: "Air loop", text: "Stale air from every room goes to the utility room, is filtered, and flows back out." },
  { name: "Greenhouse exchange", text: "CO₂-rich air goes up to the plants and oxygen-rich air comes back down through the filter. The plants support life support; they do not replace it." },
  { name: "Light and growth", text: "The greenhouse grow lights (red, blue and white LED) follow the same day, evening and night schedule as the lights in the house." },
  { name: "Soundscape", text: "Masking by day, sleep scenes at night, both adjustable by hand." },
];

/** Why the agent stops short of diagnosis. Added after a reviewer asked us to explain the reason, not only state the rule. */
export const WHY_NO_DIAGNOSIS: readonly { title: string; text: string }[] = [
  { title: "It can be wrong", text: "In our own tests on simulated data, nudging one input (the check-in score) dropped every model to about chance. A wrong medical label on a real person could do harm." },
  { title: "It sees patterns, not causes", text: "The agent can notice that someone’s sleep, voice or heart rate has moved away from their own normal. It cannot tell why. Working that out takes a trained professional who can ask questions and look at the whole person." },
  { title: "Labels would cost trust", text: "The check-in is the strongest signal we have. If the habitat started labeling people, a crew might stop being open with it, and the system would lose the thing it depends on most." },
  { title: "Someone has to be responsible", text: "A medical decision needs a person who answers for it. Software cannot do that." },
];

/** The balance between monitoring and medical care: what each side does, in order. */
export const WHO_DECIDES: readonly { who: string; does: string }[] = [
  { who: "The agent watches and helps", does: "It notices a change from a person’s own normal, makes small changes that are easy to undo (light, air, sound), and tells that person what it saw and what it did." },
  { who: "The crew member stays in control", does: "They can override any change. Their data stays on board, and they choose what to share with the medical team on the ground. Nothing is sent on its own." },
  { who: "Professionals have the last say", does: "Flight surgeons and behavioral health specialists at mission control review what the crew shares and advise them. Medical decisions are theirs and the crew’s, never the agent’s." },
];
