/**
 * Camera check-in: an IDEA for a fourth sense, shown as a demo on the AI & Sound page.
 * Small cameras in the shared rooms would read a few signals from a crew member's face.
 * Nothing here is built, no camera is in our electronics plan yet, and every number below is made up for the demo.
 */

export type Region = "eyes" | "skin" | "brows" | "mouth" | "head";
export type Level = "normal" | "changed" | "off";

export interface Reading {
  id: string;
  region: Region;
  label: string;
  value: string;
  /** this person's own usual value, which is what the agent compares against */
  usual: string;
  level: Level;
}

export interface CrewMember {
  id: string;
  name: string;
  room: string;
  /** how open the eyes are drawn, 0..1 */
  eyes: number;
  /** how far the brows are drawn down, 0..1 */
  brow: number;
  cameraOn: boolean;
  readings: readonly Reading[];
  summary: string;
  /** what the habitat would do, through parts we already plan */
  response: readonly string[];
}

/** What a camera can and cannot tell us. Evidence notes are our reading of the research and should be checked. */
export const SIGNALS: readonly { region: Region; name: string; how: string; trust: string }[] = [
  { region: "eyes", name: "Blinks and eye closure", how: "Counts blinks and how long the eyes stay closed.", trust: "Used in driver-drowsiness systems. A good sign of tiredness." },
  { region: "mouth", name: "Yawns", how: "Watches how wide the mouth opens and for how long.", trust: "A simple, visible sign of tiredness." },
  { region: "skin", name: "Pulse from skin color", how: "Skin changes color very slightly with each heartbeat. A camera can pick that up from the forehead and cheeks.", trust: "Works in research in steady light when the person is still. Less reliable when they move." },
  { region: "head", name: "Head position and breathing", how: "Tracks nods, slumping, and the small rise and fall of the shoulders.", trust: "Reasonable for posture; breathing rate is rough." },
  { region: "brows", name: "Face muscle movement", how: "Measures movements such as lowered brows or a tight jaw.", trust: "The movement can be measured. What it means about a feeling is disputed by researchers, so we treat it as a weak hint only." },
];

export const CREW: readonly CrewMember[] = [
  {
    id: "a",
    name: "Crew member A",
    room: "Galley",
    eyes: 0.95,
    brow: 0.1,
    cameraOn: true,
    readings: [
      { id: "blink", region: "eyes", label: "Blink rate", value: "16 / min", usual: "15 / min", level: "normal" },
      { id: "closure", region: "eyes", label: "Eyes closed", value: "4% of the time", usual: "4%", level: "normal" },
      { id: "pulse", region: "skin", label: "Pulse (from skin)", value: "66 bpm", usual: "64 bpm", level: "normal" },
      { id: "yawn", region: "mouth", label: "Yawns, last 10 min", value: "0", usual: "0–1", level: "normal" },
      { id: "brow", region: "brows", label: "Brow tension", value: "Low", usual: "Low", level: "normal" },
      { id: "head", region: "head", label: "Head position", value: "Upright", usual: "Upright", level: "normal" },
    ],
    summary: "Everything is close to A’s own normal.",
    response: ["No change. The room stays as A set it."],
  },
  {
    id: "b",
    name: "Crew member B",
    room: "Lab and workshop",
    eyes: 0.5,
    brow: 0.25,
    cameraOn: true,
    readings: [
      { id: "blink", region: "eyes", label: "Blink rate", value: "27 / min", usual: "14 / min", level: "changed" },
      { id: "closure", region: "eyes", label: "Eyes closed", value: "13% of the time", usual: "4%", level: "changed" },
      { id: "pulse", region: "skin", label: "Pulse (from skin)", value: "61 bpm", usual: "63 bpm", level: "normal" },
      { id: "yawn", region: "mouth", label: "Yawns, last 10 min", value: "4", usual: "0–1", level: "changed" },
      { id: "brow", region: "brows", label: "Brow tension", value: "Low", usual: "Low", level: "normal" },
      { id: "head", region: "head", label: "Head position", value: "Nodding forward", usual: "Upright", level: "changed" },
    ],
    summary: "B looks more tired than usual: more blinking, longer eye closures, yawns and a nodding head.",
    response: ["Light loop in the lab shifts to a brighter, cooler white.", "Fresh-air fan in that room steps up.", "The agent tells B what it saw and suggests a break. B can dismiss it."],
  },
  {
    id: "c",
    name: "Crew member C",
    room: "Gym",
    eyes: 0.85,
    brow: 0.8,
    cameraOn: true,
    readings: [
      { id: "blink", region: "eyes", label: "Blink rate", value: "19 / min", usual: "17 / min", level: "normal" },
      { id: "closure", region: "eyes", label: "Eyes closed", value: "5% of the time", usual: "5%", level: "normal" },
      { id: "pulse", region: "skin", label: "Pulse (from skin)", value: "92 bpm", usual: "68 bpm", level: "changed" },
      { id: "yawn", region: "mouth", label: "Yawns, last 10 min", value: "0", usual: "0–1", level: "normal" },
      { id: "brow", region: "brows", label: "Brow tension", value: "High", usual: "Low", level: "changed" },
      { id: "head", region: "head", label: "Head position", value: "Upright", usual: "Upright", level: "normal" },
    ],
    summary: "C’s pulse is well above their usual and their brow is tense. C is in the gym, so exercise is the likely reason. The camera cannot tell.",
    response: ["No change yet. The agent waits and checks again after C leaves the gym.", "If it is still raised at rest, it asks C at the daily check-in rather than guessing."],
  },
  {
    id: "d",
    name: "Crew member D",
    room: "Quiet lounge",
    eyes: 0.9,
    brow: 0.1,
    cameraOn: false,
    readings: [],
    summary: "D has switched the camera check-in off. The agent uses only what D chooses to share.",
    response: ["Nothing is read from D’s face. The habitat still responds to the check-in and the cabin sensors."],
  },
];

/** The rules we would hold the cameras to. */
export const CAMERA_RULES: readonly string[] = [
  "No cameras in crew quarters or the wash room.",
  "Each crew member agrees to it and can switch it off for themselves at any time.",
  "The picture is turned into numbers on board and then thrown away. No video is stored or sent to Earth.",
  "A camera reading never stands alone. It is checked against the daily check-in and the other sensors.",
  "It reports change from a person’s own normal. It does not name an emotion or a condition.",
];
