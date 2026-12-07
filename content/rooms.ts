import type { Status } from "./site";

/**
 * Every room of the version 2 habitat, for the interactive model.
 * Extents are in plan meters: x from the airlock end, y from the back wall to the open front.
 * A room can be more than one rectangle (the bathroom is L-shaped, the greenhouse wraps three sides).
 */

export type FloorId = 1 | 2;

export interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface RoomPart {
  name: string;
  status: Status;
}

export interface Room {
  id: string;
  floor: FloorId;
  name: string;
  area: string;
  purpose: string;
  /** why the room is where it is and shaped the way it is */
  design: string;
  /** what is in the room, one thing per line */
  features: readonly string[];
  /** how a crew member uses it on a normal day */
  dayToDay: string;
  /** what the Aether agent watches and changes here (planned behavior) */
  monitors?: string;
  adapts?: string;
  parts?: readonly RoomPart[];
  note?: string;
  rects: readonly Rect[];
  /** where the label sits */
  label: { x: number; y: number };
  /** title of the matching stop in the agent walkthrough, if there is one */
  stop?: string;
}

export interface FloorInfo {
  id: FloorId;
  name: string;
  size: string;
  summary: string;
}

export const FLOORS: readonly FloorInfo[] = [
  {
    id: 1,
    name: "Floor 1: work floor",
    size: "12 × 9 m, rigid module",
    summary: "Arrives pre-built. Service rooms run along the back wall, living and work rooms across the front, and one hall links them all.",
  },
  {
    id: 2,
    name: "Floor 2: quiet floor",
    size: "10 × 7 m, inflatable, with the greenhouse around it",
    summary: "Quiet-only. Four crew rooms in the corners, a lounge in the middle, and the working greenhouse on the roof ledge outside.",
  },
];

const ON_HAND: Status = "On hand";
const PLANNED: Status = "Planned";
const CREW_COLORS = { q1: "coral", q2: "blue", q3: "sage", q4: "mustard" } as const;

function crewRoom(id: keyof typeof CREW_COLORS, number: number, area: string, rect: Rect, stop: string): Room {
  return {
    id,
    floor: 2,
    name: `Crew quarters ${number}`,
    area,
    purpose: "One astronaut’s private room for sleep and personal time.",
    design:
      "The four crew rooms sit in the corners of the quiet floor, as far as possible from the airlock pumps and life-support machinery downstairs. They have no windows on purpose: darkness and quiet make it easier to keep a sleep rhythm when the Sun outside does not follow a 24-hour day.",
    features: [
      "Bed with a nightstand and lamp",
      "Desk with a laptop and chair",
      "Wardrobe on the dividing wall",
      `Accent color: ${CREW_COLORS[id]}, repeated on this person’s plot in the greenhouse`,
    ],
    dayToDay: "This is where the day ends and begins. The light dims toward this person’s own bedtime, their sleep sounds start, and the light rises again before they wake.",
    monitors: "When this person goes to bed and gets up.",
    adapts: "Light that dims toward bedtime and rises in the morning, and their own sleep sounds. They can turn either down or off by hand, and the agent learns from that.",
    parts: [
      { name: "LED loop · floor 2", status: ON_HAND },
      { name: "Speaker", status: PLANNED },
    ],
    rects: [rect],
    label: { x: (rect.x0 + rect.x1) / 2, y: (rect.y0 + rect.y1) / 2 },
    stop,
  };
}

export const ROOMS: readonly Room[] = [
  {
    id: "airlock",
    floor: 1,
    name: "Airlock",
    area: "6 m²",
    purpose: "The way in and out of the habitat. Suits go on and come off here, and lunar dust is held here.",
    design:
      "The airlock is in the back corner, at the start of the service band, so the noisiest and dirtiest room is as far from the living rooms as the floor allows. In version 2 its inner hatch opens straight into the main hall instead of through the wash room, which keeps traffic simple.",
    features: ["Three suits on the wall", "Boot bench", "Outer hatch on the end wall", "Inner hatch to the gallery hall", "Mist maker and air pump in the model, to show the air being cleaned"],
    dayToDay: "A crew member comes in from the surface, the purge runs, and the suit comes off here before they step into the hall.",
    monitors: "The hatch and the air in the airlock.",
    adapts: "A purge: the mist maker and air pump run for a short burst. The ESP32 caps the burst length whatever the agent asks for.",
    parts: [
      { name: "Mist maker · GPIO 16", status: ON_HAND },
      { name: "Air pump", status: ON_HAND },
    ],
    note: "Open question: now that the airlock opens to the hall, dust control has to happen inside the airlock. That part is not designed yet.",
    rects: [{ x0: 0, x1: 2.2, y0: 0, y1: 2.7 }],
    label: { x: 1.1, y: 1.35 },
    stop: "Airlock",
  },
  {
    id: "wash",
    floor: 1,
    name: "Wash",
    area: "5 m²",
    purpose: "Shower, toilet and dust rinse for the work floor.",
    design: "It sits right beside the airlock so anyone coming in dusty can rinse off before going further into the house.",
    features: ["Toilet", "Corner shower", "Vanity with a sink", "Bath mat"],
    dayToDay: "Used after surface work and during the work day, so nobody has to climb to floor 2 for a bathroom.",
    monitors: "Humidity after a shower.",
    adapts: "Air and light level, so the room dries out and stays comfortable.",
    parts: [{ name: "LED zone", status: PLANNED }],
    rects: [{ x0: 2.2, x1: 4.1, y0: 0, y1: 2.7 }],
    label: { x: 3.15, y: 1.35 },
    stop: "Wash",
  },
  {
    id: "stair",
    floor: 1,
    name: "Stair and lockers",
    area: "10 m²",
    purpose: "The way up to floor 2, with everyday crew storage built in.",
    design:
      "We tried a ladder, a straight stair and a sweeping curved stair. The curved one took too much room and stuck out, so the stair is now a quarter-turn flight built against the back wall. It is open to the hall, so it reads as part of the house and does not interrupt the flow between rooms.",
    features: ["14 steps: three up from the hall, a landing, then a straight flight along the back wall", "Four lockers under the flight", "A four-locker wall beside the utility room", "The solid stair body is the planned route for cables between floors"],
    dayToDay: "Everyone passes here many times a day. The lockers hold the daily items, so they are stored where people already walk.",
    note: "The stair has not been checked against lunar-gravity guidance.",
    rects: [{ x0: 4.1, x1: 7.9, y0: 0, y1: 2.7 }],
    label: { x: 6, y: 1.5 },
  },
  {
    id: "utility",
    floor: 1,
    name: "Utility",
    area: "7 m²",
    purpose: "Life support (air and water) and laundry.",
    design: "The machinery is grouped in one room in the service band, away from the crew quarters, so its noise and heat stay on the work floor. In the model this room holds the sensor, because it is where the habitat’s air is measured and filtered.",
    features: ["Three equipment racks", "Water tank", "Washer and dryer", "Laundry basket", "DHT11 temperature and humidity sensor in the model"],
    dayToDay: "Mostly runs on its own. The crew comes in for laundry and for checks, and the agent watches the readings all day.",
    monitors: "Temperature and humidity from the DHT11.",
    adapts: "Fan and filter level, and it tells the crew if something drifts from this crew’s normal range.",
    parts: [
      { name: "DHT11 sensor", status: ON_HAND },
      { name: "Fan and filter", status: PLANNED },
    ],
    rects: [{ x0: 7.9, x1: 10, y0: 0, y1: 3.2 }],
    label: { x: 8.95, y: 1.6 },
    stop: "Utility: life support",
  },
  {
    id: "lab",
    floor: 1,
    name: "Lab and workshop",
    area: "about 28 m² together",
    purpose: "One open work space for science, desk work, repairs and first aid.",
    design:
      "The workshop used to be boxed into its corner and felt too small. We removed its hall-side wall and the east part of the lab’s wall, so the workshop, the end of the hall and the lab are now one L-shaped room. Tools and science sit together, and the window at the end of the hall lights both.",
    features: [
      "Workbench with a vise, pegboard and 3D printer",
      "Bin shelving for spares",
      "Two desks with monitors",
      "Lab bench with a microscope",
      "Bookshelf",
      "First-aid cot and medical cabinet",
    ],
    dayToDay: "This is where most of the working day is spent: experiments, repairs, reports and anything that needs a bench.",
    monitors: "Who is working and for how long.",
    adapts: "Cooler, brighter light for focus, and a reminder to take a break after a long stretch.",
    parts: [{ name: "LED zone", status: PLANNED }],
    note: "Open question: whether medical stays in a corner of the lab or gets its own room.",
    rects: [
      { x0: 7.8, x1: 12, y0: 4.5, y1: 9 },
      { x0: 10, x1: 12, y0: 0, y1: 3.2 },
      { x0: 10, x1: 12, y0: 3.2, y1: 4.5 },
    ],
    label: { x: 9.9, y: 6.9 },
    stop: "Lab and workshop",
  },
  {
    id: "gym",
    floor: 1,
    name: "Gym",
    area: "about 13 m²",
    purpose: "Daily exercise, which matters for both the body and the mood on a long stay.",
    design:
      "The gym replaces the old wardroom at the front of the work floor. We moved the wall it shares with the kitchen inward, so the gym is smaller and the kitchen is bigger. Putting it downstairs keeps the noise of exercise off the quiet floor, and it gives the fitness equipment the home it did not have before.",
    features: ["Treadmill with hand rails and a console", "Exercise bike", "Weights rack with three shelves", "Exercise mat", "Window on the outer wall", "Entered from the hall"],
    dayToDay: "Each astronaut gets a workout slot. The agent can suggest one when someone’s stress is up, and it backs the workout with more air and brighter light.",
    monitors: "Workouts, and heart rate once we add a pulse sensor.",
    adapts: "More air and brighter light during exercise, then back to normal afterward.",
    parts: [{ name: "Pulse sensor", status: PLANNED }],
    note: "The equipment is drawn as simple blocks for now. The print pieces and drawing sheets still show the old wardroom.",
    rects: [{ x0: 0, x1: 3.08, y0: 4.3, y1: 9 }],
    label: { x: 1.55, y: 6.7 },
    stop: "Gym",
  },
  {
    id: "galley",
    floor: 1,
    name: "Galley and dining",
    area: "about 21 m²",
    purpose: "The kitchen and the table where the crew eats together.",
    design:
      "The kitchen is at the center of the floor, facing the stair, because it is the room everyone uses most. The fittings run along the walls like a modern home, which leaves the middle open, and the dining table sits at the front next to the cooking area so cooking and eating happen in one place.",
    features: [
      "Sink and cooktop run with wall cabinets on the gym-side wall",
      "Fridge, oven tower and pantry on the study-side wall",
      "A short extra counter",
      "Dining table with six chairs at the front of the room",
    ],
    dayToDay: "Meals are the one time the whole crew is together, so this room does double duty as the meeting room.",
    monitors: "Meal times and who is at the table.",
    adapts: "Warm light at dinner and a quieter soundscape so people talk.",
    parts: [{ name: "LED zone and speaker", status: PLANNED }],
    note: "The new fittings are drawn as simple blocks for now.",
    rects: [{ x0: 3.08, x1: 7.8, y0: 4.3, y1: 9 }],
    label: { x: 5.5, y: 6.3 },
    stop: "Galley and dining",
  },
  {
    id: "hall",
    floor: 1,
    name: "Gallery hall",
    area: "full width of the floor",
    purpose: "The one passage that links every room on the work floor.",
    design: "We did not want boxes for rooms. One hall runs the full width with every room opening off it, so there are no dead ends, and a window at the far end gives it a view.",
    features: ["Rug", "Window seat at the end", "One plant", "Openings without doors or arch frames, to save filament on the model"],
    dayToDay: "The route from the airlock to everything else. It is also where the agent’s air paths run between rooms.",
    rects: [{ x0: 0, x1: 10, y0: 2.7, y1: 4.5 }],
    label: { x: 5.2, y: 3.6 },
  },
  crewRoom("q1", 1, "9.5 m²", { x0: 1, x1: 3.7, y0: 0.2, y1: 3.7 }, "Crew quarters"),
  crewRoom("q2", 2, "9.5 m²", { x0: 1, x1: 3.7, y0: 3.7, y1: 7.2 }, "Learning in action"),
  crewRoom("q3", 3, "9 m²", { x0: 8.4, x1: 11, y0: 0.2, y1: 3.7 }, "Crew quarters"),
  crewRoom("q4", 4, "9 m²", { x0: 8.4, x1: 11, y0: 3.7, y1: 7.2 }, "Crew quarters"),
  {
    id: "bath",
    floor: 2,
    name: "Bathroom",
    area: "6 m²",
    purpose: "The bathroom for the quiet floor.",
    design: "It started as a round room, but that left empty space beside it. It is now one L-shaped room that uses that space, with its door off the stair landing so nobody walks through the lounge to reach it. No window, like the bedrooms.",
    features: ["Walk-in shower with a screen", "Double vanity", "Toilet", "Bath mat"],
    dayToDay: "Morning and evening routines for all four crew.",
    note: "Open question: one bathroom for four crew on this floor may not be enough.",
    rects: [
      { x0: 3.76, x1: 5.05, y0: 0.3, y1: 2.8 },
      { x0: 5.05, x1: 6.95, y0: 1.27, y1: 2.8 },
    ],
    label: { x: 5, y: 2.1 },
  },
  {
    id: "landing",
    floor: 2,
    name: "Stair landing",
    area: "3 m²",
    purpose: "Where the stair from floor 1 arrives.",
    design: "The stair comes up in a slot along the back wall, so the landing is small and leads straight to the lounge.",
    features: ["Guard rail around the stair opening", "Mat", "Doors to the bathroom and to crew quarters 3"],
    dayToDay: "A few steps between the work floor and the quiet floor.",
    rects: [
      { x0: 6.95, x1: 8.4, y0: 0.3, y1: 3.0 },
      { x0: 5.05, x1: 6.95, y0: 0.3, y1: 1.27 },
    ],
    label: { x: 7.6, y: 1.6 },
  },
  {
    id: "lounge",
    floor: 2,
    name: "Quiet lounge",
    area: "20 m²",
    purpose: "Reading, conversation and winding down.",
    design: "The lounge is the center of the quiet floor, with the four crew rooms around it. We kept it uncluttered on purpose. It has the only windows on this floor and the only door to the greenhouse.",
    features: ["Sectional sofa", "Coffee table and rug", "Bookshelf", "Two plants", "Two windows on the front wall", "Airtight door to the greenhouse"],
    dayToDay: "Evenings. The crew gathers here after dinner, and it is the way out to the garden.",
    monitors: "Mood from the check-ins.",
    adapts: "Warm light and soft sound in the evening.",
    parts: [{ name: "LED loop · floor 2", status: ON_HAND }],
    rects: [{ x0: 3.7, x1: 8.4, y0: 3.0, y1: 7.2 }],
    label: { x: 6.05, y: 5.1 },
    stop: "Quiet lounge",
  },
  {
    id: "greenhouse",
    floor: 2,
    name: "Greenhouse",
    area: "about 33 m²",
    purpose: "Where the astronauts grow their own things, food and experiments, and a place to get away.",
    design:
      "It began as a small pod on the side. We moved it onto the roof ledge of floor 1, wrapped around three sides of the upper floor, which uses space that was empty and makes the garden much bigger. There is no furniture in it: it is a working grow space.",
    features: [
      "Crew plots: one bed per person, marked in their room color",
      "Experiment beds: regolith-simulant against normal soil, sealed growth chambers, a dwarf grain trial",
      "Food crops along the glass: leafy greens, tomatoes, dwarf wheat, root crops",
      "Two three-tier seedling racks with grow-light bars",
      "Aquaponics tank: fish below, greens on top",
      "Five hydroponic towers",
      "Two dwarf fruit trees",
    ],
    dayToDay: "Plants move from the seedling racks to the beds and towers, then to harvest and the galley. Tending a personal plot is also time away from everyone else.",
    monitors: "Light and humidity for the plants.",
    adapts: "The grow lights, on the same day, evening and night schedule as the house lights. It suggests garden time when someone’s stress is up.",
    parts: [{ name: "Grow-light pixels", status: PLANNED }],
    note: "Open questions: pressure, shielding and structural loads for a glazed greenhouse. Crop choices are examples; food yield and oxygen output have not been calculated.",
    rects: [
      { x0: 0, x1: 12, y0: 7.2, y1: 9 },
      { x0: 0, x1: 1, y0: 0.9, y1: 7.2 },
      { x0: 11, x1: 12, y0: 0.9, y1: 7.2 },
    ],
    label: { x: 6, y: 8.2 },
    stop: "Greenhouse",
  },
];

/** The room at a point on a floor. Smaller rooms win so the hall does not swallow its neighbors. */
export function roomAt(floor: FloorId, x: number, y: number): Room | undefined {
  let best: Room | undefined;
  let bestArea = Infinity;
  for (const room of ROOMS) {
    if (room.floor !== floor) continue;
    for (const rect of room.rects) {
      if (x < rect.x0 || x > rect.x1 || y < rect.y0 || y > rect.y1) continue;
      const area = (rect.x1 - rect.x0) * (rect.y1 - rect.y0);
      if (area < bestArea) {
        best = room;
        bestArea = area;
      }
    }
  }
  return best;
}
