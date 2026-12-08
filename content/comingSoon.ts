/**
 * The Coming soon page: short sneak peeks of work that is planned but not built.
 * Keep every entry honest about its stage, and keep it short; details go on the real page once the work exists.
 */

export type Stage = "Idea" | "Planned" | "Parts on the way";

export interface Signal {
  name: string;
  why: string;
}

/** What a wearable could read. These are the signals our previous-solutions and patent research pointed to. */
export const WEARABLE_SIGNALS: readonly Signal[] = [
  { name: "Pulse", why: "How hard the body is working right now." },
  { name: "Beat-to-beat timing", why: "Small changes between heartbeats shift with stress and rest." },
  { name: "Skin temperature", why: "Drifts with sleep cycles and with feeling unwell." },
  { name: "Sleep and movement", why: "How long, how broken, and how active the day was." },
];

export interface PairStep {
  step: string;
  text: string;
}

/** How the wearable would join the loop the habitat already runs. */
export const WEARABLE_LOOP: readonly PairStep[] = [
  { step: "Wear", text: "A band or ring reads body signals through the day and night, with nothing to remember to do." },
  { step: "Learn", text: "The agent learns each person’s own usual, so it compares you with you, not with an average." },
  { step: "Notice", text: "When several signals move away from that usual together, the agent takes note. One odd reading is not enough." },
  { step: "Respond", text: "The habitat adjusts light, air and sound in that person’s rooms, and says what it changed and why." },
];

export const WEARABLE_RULES: readonly string[] = [
  "It supports the crew. It never diagnoses: a band sees patterns, not causes, and it can be wrong.",
  "Exercise looks like stress to a sensor, so readings taken in the gym are set aside.",
  "The data stays on board, and each person can switch their band off.",
];

export interface Peek {
  title: string;
  stage: Stage;
  teaser: string;
}

export const MORE_PEEKS: readonly Peek[] = [
  { title: "The agent, running live", stage: "Planned", teaser: "Our own AI agent on a laptop beside the model, with no internet, explaining each change it makes." },
  { title: "Sound in every room", stage: "Planned", teaser: "Small speakers that cover machine noise with a steady hum by day and play sleep scenes at night." },
  { title: "A greenhouse that glows", stage: "Planned", teaser: "Grow lights in the greenhouse, paired with the house lights so the two never fight." },
  { title: "The air loop", stage: "Planned", teaser: "A fan and filter in the utility room, with pulse and CO₂ sensors feeding the agent." },
  { title: "Camera check-in", stage: "Idea", teaser: "Small cameras that read a face against that person’s own usual. A preview is on the AI & Sound page." },
];
