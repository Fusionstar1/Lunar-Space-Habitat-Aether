/**
 * "The Aether Gazette": the newspaper page used for the page switch. One story per site page, in nav order.
 * Every sentence here restates something already on the site; when the site's facts change, change these too.
 */

export interface GazetteStory {
  href: string;
  kicker: string;
  headline: string;
  deck: string;
  /** paragraphs of the article */
  body: readonly string[];
  /** picture from public/assets, with its caption; null for a text-only story */
  picture: { scene: "hero" | "wide" | "low" | "exploded"; caption: string } | null;
  /** "feature" puts the picture beside the text; "column" sets it at the top of the first column */
  layout: "feature" | "column";
  columns: 2 | 3;
}

export const GAZETTE = {
  masthead: "The Aether Gazette",
  motto: "All the news from one small home on the Moon",
  dateline: "Lunar edition · NASA HUNCH 2026–27 · Frisco, Texas",
  ad: { line: "The Lunar Line", offer: "One way to the Moon", small: "Tickets on the front page" },
  footer: "Printed for NASA HUNCH 2026–27 by students of the Frisco ISD Career and Technical Education Center. Figures come from the team’s own project documents.",
} as const;

export const STORIES: readonly GazetteStory[] = [
  {
    href: "/",
    kicker: "Front page",
    headline: "Students design a home on the Moon",
    deck: "A two-floor habitat that looks after its crew with light, air and sound.",
    picture: { scene: "hero", caption: "The Aether habitat, version 2, as the team pictures it on the lunar surface." },
    layout: "feature",
    columns: 2,
    body: [
      "FRISCO, Texas. Two students at the Frisco ISD Career and Technical Education Center are designing a home for the Moon that pays attention to the people inside it. Their NASA HUNCH 2026–27 project, Aether, is a two-floor habitat for a crew of two to four near Shackleton Crater at the lunar south pole.",
      "Long missions mean months of isolation, confinement, broken sleep cycles and constant machinery noise. Today’s habitat designs keep astronauts physically safe, but they do not notice when someone is struggling.",
      "Aether senses three things: what crew members say at a daily check-in, their body signals, and the cabin around them. It learns each person’s own normal and responds with light, air and sound. Anyone can override it by hand, and it learns from that too.",
      "The team is clear about the limit. The AI supports the crew. It never makes a medical decision on its own.",
      "Since their Preliminary Design Review the students have reworked the whole design: a bigger 1:20 model, furnished rooms, a gym, a working greenhouse around the top floor and a crown roof. Crews would stay 30 days to two months, and the habitat would run unattended for 6 to 24 months between visits.",
    ],
  },
  {
    href: "/problem",
    kicker: "Problem & research",
    headline: "Isolation wears on lunar crews",
    deck: "Months of confinement, broken sleep and constant machine noise.",
    picture: null,
    layout: "column",
    columns: 2,
    body: [
      "The challenge asks for AI-driven psychological monitoring and adaptive support for crew mental health, in a design that is realistic for lunar deployment.",
      "The team studied what already exists. The BEAM module on the space station is a passive inflatable used for storage. Philips Hue’s natural light follows the clock, with no input from the person. A Fitbit only notifies. CIMON-2 read emotion from language alone and relied on a cloud service on Earth.",
      "Each one leaves part of the job undone, from sensing a person to changing the room around them. That gap is what Aether is meant to fill.",
      "The rules are strict. The display board is exactly 2 ft × 2 ft. Each crew member needs at least 20 m³ of habitable volume. Lunar dust stays out of the living space, and crew quarters are kept away from noisy areas.",
      "Psychological and health data stay on board and are encrypted, and crew consent is part of the protocol.",
      "Five concepts were scored. The printed habitat with an ESP32, an LED strip and a dashboard came first with 28 points.",
    ],
  },
  {
    href: "/habitat",
    kicker: "The habitat",
    headline: "Two floors, a gym and a greenhouse",
    deck: "Version 2 of the 1:20 model, room by room.",
    picture: { scene: "exploded", caption: "Roof and upper floor lifted away to show the rooms." },
    layout: "feature",
    columns: 2,
    body: [
      "Version 2 of Aether is a two-floor home. The lower floor is a rigid module, 12 by 9 meters, that arrives pre-built. Its airlock opens to one gallery hall that every room opens off: a wash room, a utility room for air and water, a gym, a galley with a dining table, and one open lab and workshop.",
      "A stair built into the back wall leads to the inflatable upper floor, which is quiet-only. Four crew quarters stand in the corners with no windows, for darkness and quiet.",
      "A working greenhouse of about 33 m² wraps around that floor. Above it sits a crown roof with an atrium skylight, and at night a shell covers the top-floor glass and carries solar panels.",
      "The model is drawn at 1:20 so it fills the board. Nothing in version 2 has been printed yet.",
    ],
  },
  {
    href: "/ai",
    kicker: "AI & sound",
    headline: "An agent that learns its crew",
    deck: "It supports the crew. It never diagnoses.",
    picture: { scene: "low", caption: "The agent would run the whole house from a laptop." },
    layout: "column",
    columns: 3,
    body: [
      "The team has decided to build its own agent, one that learns as the astronauts use the habitat, so it becomes unique to that crew.",
      "Its brain is a language model running on a laptop with no internet. It runs the daily check-in, reasons about what it sees and explains each action. A learner keeps a personal baseline for each astronaut and learns from the times they override the habitat by hand.",
      "The agent can do only a short list of things: read the sensors, set lights, set air, set sound, purge the airlock, and open or close the night shell. Every call is range-checked and logged, and the ESP32 keeps its own limits no matter what the AI asks for.",
      "Sound is part of the plan. Speakers in every room would cover ventilation and machine noise with tuned tones, so it reads as one steady, calm hum, with sleep sounds at night.",
      "An early offline classifier reached 0.83 accuracy on simulated data. The agent itself is in progress, and its code has not been run.",
    ],
  },
  {
    href: "/electronics",
    kicker: "Electronics",
    headline: "Inside the wiring of the model",
    deck: "An ESP32, a light loop, a mist maker and sensors.",
    picture: { scene: "wide", caption: "Each part has a place in the model." },
    layout: "column",
    columns: 2,
    body: [
      "An ESP32 controller sits on the console tray at the front of the board and talks to a laptop over USB. A power module with a 9 V adapter supplies 5 V to the breadboard.",
      "A WS2812B LED strip loops around the floor 2 wall on GPIO 5, for lighting that follows the day and the crew. In the airlock, a mist maker on GPIO 16 shows the air being cleaned.",
      "A DHT11 sensor in the utility room reads temperature and humidity. Its pin, like the air pump’s, is not decided.",
      "Still planned: a circulation fan and filter, speakers, grow-light pixels for the greenhouse, LED zones downstairs, and pulse and CO₂ sensors.",
    ],
  },
  {
    href: "/timeline",
    kicker: "Timeline",
    headline: "The road from first sketch to version 2",
    deck: "What is done, what is in progress and what comes next.",
    picture: null,
    layout: "column",
    columns: 2,
    body: [
      "The project began in September with a problem statement, research, a decision matrix and storyboards. Wiring plans, a breadboard and the first models followed, then a trifold board and practice defenses.",
      "On October 28 the team took the version 1 model to its Preliminary Design Review.",
      "November brought version 2: both floors redesigned at 1:20, a greenhouse, and 12 print pieces exported.",
      "On December 6 came the decision to build their own AI agent, along with the gym, galley and lab changes and the sound feature.",
      "Next: update the CAD, print and assemble version 2, wire the electronics into it and build the agent. A course milestone on February 4, 2027 calls for a 60%+ working prototype and a presentation board.",
    ],
  },
  {
    href: "/team",
    kicker: "The team",
    headline: "Meet the team behind Aether",
    deck: "Two students and their instructor.",
    picture: null,
    layout: "column",
    columns: 2,
    body: [
      "Aether is the work of Sanjit Akula and Yasho Chopperla, students at the Frisco ISD Career and Technical Education Center in Frisco, Texas. Their instructor is Forrest Medcalf.",
      "The project is entered in NASA HUNCH 2026–27 on the Software, Biomedical Engineering and Architecture tracks. The work is split between hardware and structures, and AI, software and sensors.",
    ],
  },
];
