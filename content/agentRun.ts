import type { Status } from "./site";

/**
 * The agent walkthrough on the AI page: the same story as our concept video,
 * told stop by stop on the live 3D model.
 *
 * Positions are in meters on the habitat plan: x from the airlock end,
 * y from the back wall to the open front. "floor" picks the height.
 */

export type Level = "all" | "floor2" | "floor1";
export type Mood = "day" | "evening" | "night" | "cycle";
export type FlowColor = "fresh" | "stale" | "oxygen" | "signal";

export interface Spot {
  x: number;
  y: number;
  floor: 0 | 1 | 2; // 0 = the display board, 1 and 2 = the habitat floors
  /** ring radius in meters */
  r?: number;
}

export interface Flow {
  color: FlowColor;
  path: readonly Spot[];
}

export interface Chip {
  name: string;
  status: Status;
}

export interface Point {
  label: string;
  text: string;
  status?: string;
}

export interface Stop {
  section: string;
  title: string;
  sentence: string;
  monitors?: string;
  adapts?: string;
  points?: readonly Point[];
  note?: string;
  hardware?: readonly Chip[];
  code: string;
  output: string;
  level: Level;
  mood?: Mood;
  focus: Spot;
  /** camera distance in model millimeters */
  distance: number;
  rings?: readonly Spot[];
  flows?: readonly Flow[];
  /** draw the signal beam from the laptop to the focus */
  beam?: boolean;
  seconds?: number;
}

export const LAPTOP: Spot = { x: 6, y: 10.8, floor: 0 };

const ROOM = {
  center: { x: 6, y: 4.5, floor: 2 },
  airlock: { x: 1.1, y: 1.35, floor: 1, r: 0.9 },
  wash: { x: 3.15, y: 1.35, floor: 1, r: 0.8 },
  stair: { x: 6, y: 1.4, floor: 1 },
  utility: { x: 8.95, y: 1.6, floor: 1, r: 0.9 },
  workshop: { x: 11, y: 1.6, floor: 1, r: 0.8 },
  hall: { x: 6, y: 3.6, floor: 1 },
  gym: { x: 2.0, y: 6.6, floor: 1, r: 1.4 },
  galley: { x: 6, y: 6.6, floor: 1, r: 1.4 },
  lab: { x: 9.9, y: 6.75, floor: 1, r: 1.4 },
  q1: { x: 2.35, y: 1.95, floor: 2, r: 1.0 },
  q2: { x: 2.35, y: 5.45, floor: 2, r: 1.0 },
  q3: { x: 9.7, y: 1.95, floor: 2, r: 1.0 },
  q4: { x: 9.7, y: 5.45, floor: 2, r: 1.0 },
  lounge: { x: 6.05, y: 5.1, floor: 2, r: 1.5 },
  ghFront: { x: 6, y: 8.1, floor: 2, r: 0.8 },
  ghWest: { x: 0.5, y: 4, floor: 2, r: 0.5 },
  ghEast: { x: 11.5, y: 4, floor: 2, r: 0.5 },
} as const satisfies Record<string, Spot>;

const FLOOR1_ROOMS: readonly Spot[] = [ROOM.airlock, ROOM.wash, ROOM.utility, ROOM.workshop, ROOM.gym, ROOM.galley, ROOM.lab];
const CREW_ROOMS: readonly Spot[] = [ROOM.q1, ROOM.q2, ROOM.q3, ROOM.q4];

const ON_HAND = "On hand" satisfies Status;
const PLANNED = "Planned" satisfies Status;

export const STOPS: readonly Stop[] = [
  {
    section: "Intro",
    title: "One agent runs the house",
    sentence: "The Aether agent looks after the whole habitat and learns the crew as they live in it.",
    monitors: "Each astronaut’s check-in, their body signals, and the cabin around them.",
    adapts: "Light, air and sound, room by room.",
    hardware: [
      { name: "Laptop", status: ON_HAND },
      { name: "ESP32", status: ON_HAND },
    ],
    code: 'agent = AetherAgent(crew=["A", "B", "C", "D"])\nagent.run()',
    output: "agent ready · 4 crew profiles · 6 tools",
    level: "all",
    focus: ROOM.center,
    distance: 1900,
    beam: true,
  },
  {
    section: "Iterations",
    title: "Iterations",
    sentence: "How the AI changed from our first idea to the agent we are building now.",
    points: [
      { label: "01", text: "Offline classifier. Random Forest, 0.83 accuracy on simulated data.", status: "Tested on data" },
      { label: "02", text: "Rule-based states with hold times. Never wired.", status: "Designed" },
      { label: "03", text: "Online learner that adapts to each astronaut.", status: "Designed" },
      { label: "04", text: "The Aether agent.", status: "In progress" },
    ],
    code: "model = RandomForestClassifier()\nmodel.fit(X_train, y_train)\nmodel.score(X_test, y_test)",
    output: "0.83 on simulated data · 0.54 with a biased check-in",
    level: "all",
    focus: ROOM.center,
    distance: 2300,
    seconds: 9,
  },
  {
    section: "Agent",
    title: "How the agent thinks",
    sentence: "The model decides, code checks the decision, and the ESP32 acts.",
    points: [
      { label: "Brain", text: "Runs the daily check-in and explains each action." },
      { label: "Learner", text: "Keeps a personal baseline for each astronaut." },
      { label: "Memory", text: "One profile per person, kept on the laptop." },
      { label: "Tools", text: "Lights, air, sound, airlock purge, night shell. Every call is range-checked and logged." },
      { label: "Safety", text: "The ESP32 keeps its own limits whatever the AI asks." },
    ],
    code: "action = brain.decide(state, profile)\ntools.validate(action)  # range checks\nesp32.send(action)",
    output: "set_lights(zone='lounge', warm=0.6) · ok",
    level: "all",
    focus: ROOM.center,
    distance: 2100,
    beam: true,
    seconds: 11,
  },
  {
    section: "Hardware",
    title: "Where the parts are",
    sentence: "The controller sits at the front of the board. Every sensor and actuator sits in the room it serves.",
    hardware: [
      { name: "ESP32", status: ON_HAND },
      { name: "DHT11 · life support", status: ON_HAND },
      { name: "LED loop · floor 2 · GPIO 5", status: ON_HAND },
      { name: "Mist maker · airlock · GPIO 16", status: ON_HAND },
      { name: "Air pump · airlock", status: ON_HAND },
      { name: "Fan and filter", status: PLANNED },
      { name: "Speakers", status: PLANNED },
      { name: "Grow-light pixels", status: PLANNED },
      { name: "Night shell", status: "Concept" },
    ],
    code: "link = serial.Serial(port, 115200)\nstate = json.loads(link.readline())",
    output: '{"temp": 22.4, "rh": 41}',
    level: "all",
    focus: { x: 6, y: 5.5, floor: 1 },
    distance: 2000,
    rings: [ROOM.utility, ROOM.airlock, { ...ROOM.lounge, r: 2.4 }, { ...LAPTOP, r: 0.7 }],
    flows: [
      { color: "signal", path: [LAPTOP, ROOM.utility] },
      { color: "signal", path: [LAPTOP, ROOM.airlock] },
      { color: "signal", path: [LAPTOP, ROOM.lounge] },
    ],
    seconds: 10,
  },
  {
    section: "Systems",
    title: "Air loop",
    sentence: "The Aether agent keeps the air moving through every room.",
    monitors: "Temperature and humidity in life support today. CO₂ and fan level later.",
    adapts: "How hard the fan runs, and which rooms get fresh air first.",
    hardware: [
      { name: "DHT11", status: ON_HAND },
      { name: "Fan and filter", status: PLANNED },
    ],
    code: 'air = read_sensors()["utility"]\nif air.co2 > baseline.co2:\n    set_air(zone="all", level=2)',
    output: "set_air(all, 2) · filter stage on",
    level: "floor1",
    focus: ROOM.hall,
    distance: 1750,
    rings: [ROOM.utility],
    flows: [
      { color: "stale", path: [ROOM.gym, { x: 2, y: 3.6, floor: 1 }, { x: 8.9, y: 3.6, floor: 1 }, ROOM.utility] },
      { color: "stale", path: [ROOM.galley, ROOM.hall, { x: 8.9, y: 3.6, floor: 1 }, ROOM.utility] },
      { color: "stale", path: [ROOM.airlock, { x: 1.2, y: 3.4, floor: 1 }, { x: 8.9, y: 3.4, floor: 1 }, ROOM.utility] },
      { color: "fresh", path: [ROOM.utility, { x: 9.3, y: 3.9, floor: 1 }, ROOM.lab] },
      { color: "fresh", path: [ROOM.utility, { x: 9.0, y: 3.9, floor: 1 }, { x: 6, y: 3.9, floor: 1 }, { x: 6, y: 6, floor: 1 }] },
      { color: "fresh", path: [ROOM.utility, { x: 9.0, y: 4.1, floor: 1 }, { x: 3.2, y: 4.1, floor: 1 }, ROOM.wash] },
    ],
  },
  {
    section: "Systems",
    title: "Greenhouse oxygen exchange",
    sentence: "The Aether agent links the garden to life support.",
    monitors: "CO₂-rich air leaving the house and oxygen-rich air coming back.",
    adapts: "How much air is sent up to the plants.",
    note: "The plants support life support. They do not replace it.",
    hardware: [
      { name: "Air duct between floors", status: PLANNED },
      { name: "Fan and filter", status: PLANNED },
    ],
    code: 'set_air(zone="greenhouse", level=1)',
    output: "partial loop · plants assist, the filter does the rest",
    level: "floor2",
    focus: { x: 7.5, y: 5, floor: 2 },
    distance: 1700,
    rings: [ROOM.ghFront, ROOM.ghEast, ROOM.utility],
    flows: [
      { color: "stale", path: [ROOM.utility, { x: 11.5, y: 1.6, floor: 1 }, ROOM.ghEast, { x: 11.5, y: 8.1, floor: 2 }, ROOM.ghFront] },
      { color: "oxygen", path: [ROOM.ghFront, { x: 0.5, y: 8.1, floor: 2 }, ROOM.ghWest, { x: 0.5, y: 3.4, floor: 1 }, { x: 8.9, y: 3.4, floor: 1 }, ROOM.utility] },
    ],
  },
  {
    section: "Systems",
    title: "Light and growth",
    sentence: "The Aether agent runs one light schedule for the people and the plants.",
    monitors: "The time of day and each person’s sleep pattern.",
    adapts: "House lights and grow lights together: day, evening, night.",
    hardware: [
      { name: "LED loop · floor 2", status: ON_HAND },
      { name: "Grow lights · red, blue, white LED", status: PLANNED },
    ],
    code: 'for zone in ("house", "greenhouse"):\n    set_lights(zone, scene=schedule.now())',
    output: "day → evening → night",
    level: "floor2",
    mood: "cycle",
    focus: { x: 6, y: 6, floor: 2 },
    distance: 1650,
    rings: [ROOM.ghFront, ROOM.ghWest, ROOM.ghEast, { ...ROOM.lounge, r: 2.4 }],
  },
  {
    section: "Systems",
    title: "Soundscape: masking",
    sentence: "The Aether agent turns ventilation and machine noise into one calm hum.",
    monitors: "Which machines are running in each room.",
    adapts: "Tuned tones layered over the noise. The tone set is chakra-inspired and still has to be tested.",
    hardware: [{ name: "Speakers in every room", status: PLANNED }],
    code: 'for room in rooms:\n    set_sound(room, scene="masking",\n              volume=profile.volume)',
    output: "7 rooms · masking on",
    level: "floor1",
    focus: ROOM.hall,
    distance: 1750,
    rings: FLOOR1_ROOMS,
  },
  {
    section: "Systems",
    title: "Soundscape: sleep",
    sentence: "The Aether agent gives each astronaut their own sleep sounds at night.",
    monitors: "Who has gone to bed.",
    adapts: "A sleep scene per person. Anyone can turn it down or off by hand.",
    hardware: [{ name: "Speakers in crew quarters", status: PLANNED }],
    code: 'set_sound("quarters_2",\n          scene=profile["B"].sleep_scene)',
    output: "crew B · sleep scene on",
    level: "floor2",
    mood: "night",
    focus: ROOM.center,
    distance: 1500,
    rings: CREW_ROOMS,
  },
  {
    section: "Rooms",
    title: "Airlock",
    sentence: "The Aether agent clears the air when someone comes in from outside.",
    monitors: "The hatch and the air in the airlock.",
    adapts: "A purge: the mist maker and air pump run for a short burst.",
    note: "The ESP32 caps the burst length, whatever the agent asks for.",
    hardware: [
      { name: "Mist maker · GPIO 16", status: ON_HAND },
      { name: "Air pump", status: ON_HAND },
    ],
    code: "airlock_purge()",
    output: "purge started · burst capped by the ESP32",
    level: "floor1",
    focus: ROOM.airlock,
    distance: 950,
    rings: [ROOM.airlock],
    beam: true,
    seconds: 6,
  },
  {
    section: "Rooms",
    title: "Wash",
    sentence: "The Aether agent keeps the wash room comfortable after a dusty walk.",
    monitors: "Humidity after a shower.",
    adapts: "Air and light level.",
    hardware: [{ name: "LED zone", status: PLANNED }],
    code: 'set_air("wash", level=2)',
    output: "wash · air up for a few minutes",
    level: "floor1",
    focus: ROOM.wash,
    distance: 950,
    rings: [ROOM.wash],
    beam: true,
    seconds: 6,
  },
  {
    section: "Rooms",
    title: "Utility: life support",
    sentence: "The Aether agent watches life support all day.",
    monitors: "Temperature and humidity from the DHT11.",
    adapts: "Fan and filter level, and it tells the crew if something drifts.",
    hardware: [
      { name: "DHT11", status: ON_HAND },
      { name: "Fan and filter", status: PLANNED },
    ],
    code: 'state = read_sensors()["utility"]',
    output: "temp and humidity inside this crew’s normal range",
    level: "floor1",
    focus: ROOM.utility,
    distance: 950,
    rings: [ROOM.utility],
    beam: true,
    seconds: 6,
  },
  {
    section: "Rooms",
    title: "Lab and workshop",
    sentence: "The Aether agent keeps the work space bright and focused.",
    monitors: "Who is working and for how long.",
    adapts: "Cooler, brighter light for focus, and a reminder to take a break.",
    note: "New layout: the workshop opens into the lab. The CAD shown here is being updated.",
    hardware: [{ name: "LED zone", status: PLANNED }],
    code: 'set_lights("lab", scene="focus")',
    output: "lab · focus light",
    level: "floor1",
    focus: { x: 10.2, y: 5, floor: 1 },
    distance: 1100,
    rings: [ROOM.lab, ROOM.workshop],
    beam: true,
    seconds: 7,
  },
  {
    section: "Rooms",
    title: "Galley and dining",
    sentence: "The Aether agent makes dinner feel like dinner.",
    monitors: "Meal times and who is at the table.",
    adapts: "Warm light at dinner and a quieter soundscape so people talk.",
    note: "New layout: a bigger kitchen with the dining table at the front. The CAD shown here is being updated.",
    hardware: [{ name: "LED zone and speaker", status: PLANNED }],
    code: 'set_lights("galley", scene="dinner")\nset_sound("galley", scene="quiet")',
    output: "galley · dinner scene",
    level: "floor1",
    mood: "evening",
    focus: ROOM.galley,
    distance: 1050,
    rings: [ROOM.galley],
    beam: true,
    seconds: 7,
  },
  {
    section: "Rooms",
    title: "Gym",
    sentence: "The Aether agent backs up a workout.",
    monitors: "Workouts, and heart rate once we add a pulse sensor.",
    adapts: "More air and brighter light during exercise.",
    note: "New layout: the gym replaces the wardroom. The CAD shown here still has the wardroom.",
    hardware: [{ name: "Pulse sensor", status: PLANNED }],
    code: 'set_air("gym", level=3)\nset_lights("gym", scene="active")',
    output: "gym · air up, lights up",
    level: "floor1",
    focus: ROOM.gym,
    distance: 1050,
    rings: [ROOM.gym],
    beam: true,
    seconds: 7,
  },
  {
    section: "Rooms",
    title: "Crew quarters",
    sentence: "The Aether agent learns each astronaut’s own sleep and wake rhythm.",
    monitors: "When each person goes to bed and gets up.",
    adapts: "Light that dims toward bedtime and rises in the morning, different for each person.",
    hardware: [{ name: "LED loop · floor 2", status: ON_HAND }],
    code: 'set_lights("quarters_1",\n           scene=profile["A"].wind_down)',
    output: "crew A · wind-down light",
    level: "floor2",
    mood: "evening",
    focus: ROOM.center,
    distance: 1500,
    rings: CREW_ROOMS,
    seconds: 7,
  },
  {
    section: "Rooms",
    title: "Quiet lounge",
    sentence: "The Aether agent helps the crew wind down together.",
    monitors: "Mood from the check-ins.",
    adapts: "Warm light and soft sound in the evening.",
    hardware: [{ name: "LED loop · floor 2", status: ON_HAND }],
    code: 'set_lights("lounge", warm=0.6)',
    output: "lounge · warm light",
    level: "floor2",
    mood: "evening",
    focus: ROOM.lounge,
    distance: 1100,
    rings: [ROOM.lounge],
    beam: true,
    seconds: 6,
  },
  {
    section: "Rooms",
    title: "Greenhouse",
    sentence: "The Aether agent looks after the plants and points people to them.",
    monitors: "Light and humidity for the plants.",
    adapts: "The grow lights, and it suggests garden time when someone’s stress is up.",
    hardware: [{ name: "Grow-light pixels", status: PLANNED }],
    code: 'set_lights("greenhouse", scene="grow")',
    output: "greenhouse · grow lights on",
    level: "floor2",
    focus: ROOM.ghFront,
    distance: 1250,
    rings: [ROOM.ghFront, ROOM.ghWest, ROOM.ghEast],
    beam: true,
    seconds: 6,
  },
  {
    section: "Rooms",
    title: "Night shell",
    sentence: "The Aether agent closes the shell over the top-floor glass at night.",
    monitors: "The time of day and the power the habitat needs.",
    adapts: "Shell open or closed. Its outer face carries solar panels, and the crew can switch it on and off.",
    hardware: [{ name: "Night shell", status: "Concept" }],
    code: 'shell(state="closed")',
    output: "shell closed · night mode",
    level: "all",
    mood: "night",
    focus: { x: 6, y: 4.5, floor: 2 },
    distance: 1900,
    rings: [{ x: 6, y: 4.5, floor: 2, r: 5 }],
    beam: true,
    seconds: 7,
  },
  {
    section: "Learning",
    title: "Learning in action",
    sentence: "The Aether agent learns from being corrected.",
    points: [
      { label: "1", text: "The agent starts a sleep scene for crew B." },
      { label: "2", text: "B turns the volume down by hand." },
      { label: "3", text: "The learner records the change." },
      { label: "4", text: "The next night starts quieter, for B only." },
    ],
    code: "learner.learn_one(x, y=override.volume)\ntonight = learner.predict_one(x)",
    output: "crew B · volume 0.6 → 0.4",
    level: "floor2",
    mood: "night",
    focus: ROOM.q2,
    distance: 1000,
    rings: [ROOM.q2],
    beam: true,
    seconds: 11,
  },
  {
    section: "Summary",
    title: "What makes it ours",
    sentence: "An agent that becomes unique to the crew that lives with it.",
    points: [
      { label: "Learns", text: "Each astronaut’s own normal, not one rule for everyone." },
      { label: "Acts", text: "Only through checked tools, and the ESP32 keeps the safety limits." },
      { label: "Supports", text: "It monitors and helps. It never diagnoses." },
      { label: "Next", text: "Build order: ESP32 link, then the learner, then the agent brain." },
    ],
    code: "while True:\n    state = read_sensors()\n    agent.step(state)",
    output: "not built yet · this is the plan",
    level: "all",
    focus: ROOM.center,
    distance: 2000,
    beam: true,
    seconds: 11,
  },
];

export const SECTIONS: readonly string[] = [...new Set(STOPS.map((stop) => stop.section))];
