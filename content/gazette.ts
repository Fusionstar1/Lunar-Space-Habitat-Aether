/** What each page looks like on the newspaper sheet used for the page switch. Order follows the nav. */

export interface GazetteStory {
  href: string;
  kicker: string;
  headline: string;
  deck: string;
  scene: "hero" | "wide" | "low" | "exploded";
}

export const GAZETTE = {
  masthead: "The Aether Gazette",
  dateline: "Lunar edition · NASA HUNCH 2026–27 · Frisco, Texas",
} as const;

export const STORIES: readonly GazetteStory[] = [
  { href: "/", kicker: "Front page", headline: "Students design a home on the Moon", deck: "A two-floor habitat that looks after its crew with light, air and sound.", scene: "hero" },
  { href: "/problem", kicker: "Problem & research", headline: "Isolation wears on lunar crews", deck: "Months of confinement, broken sleep and constant machine noise.", scene: "wide" },
  { href: "/habitat", kicker: "The habitat", headline: "Two floors, a gym and a greenhouse", deck: "Version 2 of the 1:20 model, room by room.", scene: "exploded" },
  { href: "/ai", kicker: "AI & sound", headline: "An agent that learns its crew", deck: "It supports the crew. It never diagnoses.", scene: "low" },
  { href: "/electronics", kicker: "Electronics", headline: "Inside the wiring of the model", deck: "An ESP32, a light loop, a mist maker and sensors.", scene: "wide" },
  { href: "/timeline", kicker: "Timeline", headline: "The road from first sketch to version 2", deck: "What is done, what is in progress and what comes next.", scene: "low" },
  { href: "/team", kicker: "The team", headline: "Meet the team behind Aether", deck: "Sanjit Akula and Yasho Chopperla, Frisco ISD CTE Center.", scene: "wide" },
];
