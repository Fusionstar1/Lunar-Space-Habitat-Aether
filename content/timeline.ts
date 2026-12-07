import type { Status } from "./site";

export interface TimelineRow {
  when: string;
  what: string;
  status: Status;
}

export const TIMELINE: readonly TimelineRow[] = [
  { when: "Sep 18–24", what: "Problem statement, constraints, research, decision matrix, storyboards", status: "Done" },
  { when: "Sep 25–Oct 2", what: "Diagrams, wiring plan, breadboard, baseplate and deck models", status: "Done" },
  { when: "Oct 3–10", what: "Dashboard, adaptation engine, serial link, closed-loop test", status: "Done" },
  { when: "Oct 11–17", what: "Model finishes, 3-minute video, notebook audit, portfolio", status: "Done" },
  { when: "Oct 18–25", what: "Trifold board, practice defenses, accelerated design review", status: "Done" },
  { when: "Oct 26–28", what: "Project website; wiring guide for the LED loop and mist maker", status: "Done" },
  { when: "Oct 28", what: "Preliminary Design Review with the version 1 model", status: "Done" },
  { when: "Nov 13–25", what: "Version 2: both floors redesigned at 1:20, greenhouse, 12 print pieces exported", status: "Done" },
  { when: "Nov 16–18", what: "Crown roof, lift-off presentation style, cargo fold-out idea, Scandinavian palette", status: "Proposed" },
  { when: "Nov 18", what: "CAD documentation package for class", status: "Done" },
  { when: "Nov 30–Dec 2", what: "Class presentation, director showcase, 7 CAD drawing sheets for version 2", status: "Done" },
  { when: "Dec 6", what: "Decision to build our own AI agent; concept video; gym, galley and lab changes; sound feature", status: "In progress" },
  { when: "Next", what: "Update the CAD, print and assemble version 2, wire the electronics into it, build the agent", status: "Planned" },
  { when: "Feb 4, 2027", what: "Course milestone: 60%+ working prototype and presentation board", status: "Planned" },
  { when: "Feb 26, 2027", what: "Course display board", status: "Planned" },
  { when: "May 5, 2027", what: "Course calendar milestone", status: "Planned" },
];

export const WORK_SPLIT: readonly string[] = [
  "Hardware and structures: baseplate, 3D-printed habitat, wiring, controller.",
  "AI, software and sensors: crew-state model, agent, dashboard, this site.",
  "Human factors, life support and presentation: zoning, greenhouse, storyboards, trifold, video.",
];

export const LESSONS: readonly string[] = [
  "We sized the decks for 1:50 by mistake when the model was 1:30. Check the scale before printing.",
  "Snap-fit slots that model at 1.8 mm print too tight; 2.2 mm with a test kit worked better.",
  "Fewer, larger print pieces beat many small ones on a school printer schedule: 77 became 42 became 21.",
  "A model that listens to only one signal is easy to fool. Ours fell from 0.83 to 0.54 accuracy with a small bias in the check-in score.",
  "Describe the AI as decision support, never as diagnosis.",
];
