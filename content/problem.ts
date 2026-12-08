export const CHALLENGE_ASKS: readonly string[] = [
  "AI-driven psychological monitoring and adaptive support for crew mental health.",
  "Smart-building technology for life support, environment and power.",
  "Habitat conditions that adapt to individual crew needs in real time.",
  "A design that is realistic for lunar deployment: size, materials, power and autonomy.",
];

export const REQUIREMENTS: readonly string[] = [
  "The display board is strictly 2 ft × 2 ft. Version 2 of the model uses all of it.",
  "At least 20 m³ of habitable volume per crew member (120 m³ recommended).",
  "Lunar dust stays out of the living space. In version 1 the airlock opened into the hygiene room. In version 2 the airlock opens to the main hall, so dust control has to happen inside the airlock; that part is not designed yet.",
  "Crew quarters are kept away from noisy areas (airlock pumps, life-support machinery, the lab). In version 2 the whole upper floor is quiet-only.",
  "Hybrid structure: a rigid lower floor that arrives pre-built and an inflatable upper floor.",
  "Sized for launch: our notes call for an 8.4 m fairing, but the rigid floor is 12 × 9 m. A fold-out cargo layout is proposed to close that gap.",
  "Psychological and health data stay on board and are encrypted; crew consent is part of the protocol.",
  "The AI supports the crew and mission planners. It never diagnoses anyone: it can be wrong, so medical decisions stay with the crew and the medical professionals on the ground.",
];

export interface Concept {
  id: string;
  name: string;
  total: number;
  chosen: boolean;
}

/** Five concepts scored on build time, live loop, board fit, crew sensing, cost and visibility (5 points each). */
export const CONCEPTS: readonly Concept[] = [
  { id: "A", name: "Printed habitat with ESP32, LED strip and dashboard", total: 28, chosen: true },
  { id: "D", name: "Dashboard-only software", total: 23, chosen: false },
  { id: "B", name: "Wearable-first (sensor puck and app)", total: 22, chosen: false },
  { id: "C", name: "Inflatable and regolith-shell showpiece", total: 18, chosen: false },
  { id: "E", name: "Construction-robot demo", total: 12, chosen: false },
];

export interface PriorSolution {
  name: string;
  kind: string;
  missing: string;
}

export const PRIOR_SOLUTIONS: readonly PriorSolution[] = [
  { name: "Bigelow BEAM on the ISS", kind: "Flight prototype (2016–)", missing: "Passive inflatable; storage only; 16 m³ is below 20 m³ per crew." },
  { name: "Philips Hue “Natural light”", kind: "Consumer product", missing: "Clock-driven only; no input from the person." },
  { name: "Fitbit Sense 2 Body Response", kind: "Consumer wearable", missing: "Notifies only; no language signal; phone and cloud dependent." },
  { name: "Delos DARWIN", kind: "Home wellness platform", missing: "Senses the house, not the person; cloud algorithms." },
  { name: "CIMON-2 (Airbus / IBM / DLR)", kind: "Flight prototype (ISS, 2019)", missing: "Language-only emotion sensing; relied on an Earth cloud service that has since been retired." },
];

export const OTHER_PRODUCTS_REVIEWED: readonly string[] = [
  "Oura Ring 5",
  "Empatica EmbracePlus",
  "Muse S Athena",
  "Philips Hue Twilight",
  "LIFX",
];

export interface Patent {
  number: string;
  title: string;
  assignee: string;
}

export const PATENTS: readonly Patent[] = [
  { number: "US 6,547,189 B1", title: "Inflatable vessel and method (TransHab)", assignee: "NASA, 2003" },
  { number: "US 10,022,556 B1", title: "Solid-state lighting assembly emulating the diurnal cycle", assignee: "NASA, 2018" },
  { number: "US 11,076,788 B2", title: "Deriving a mental state of a subject from wearables", assignee: "Nitto Denko, 2021" },
];

export const OTHER_PATENTS_REVIEWED: readonly string[] = ["CN 117627418 A", "US 11,091,929 B2 (Regishell)", "US 11,383,436 B2"];

export const ARTICLES: readonly string[] = [
  "Smith et al., 2023, JMIR",
  "Garrett-Bakelman et al., 2024, Cell",
  "NASA Human-System Standard, 2023",
  "Howard, 1992, Genesis 2",
  "Mishra et al., 2023, IJERPH",
];
