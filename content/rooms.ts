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
  inside: string;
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

export const ROOMS: readonly Room[] = [
  {
    id: "airlock",
    floor: 1,
    name: "Airlock",
    area: "6 m²",
    purpose: "The way in and out. Suits go on and come off here, and dust is held here.",
    inside: "Three suits and a boot bench. The inner hatch opens to the main hall.",
    monitors: "The hatch and the air in the airlock.",
    adapts: "A purge: the mist maker and air pump run for a short, capped burst.",
    parts: [
      { name: "Mist maker · GPIO 16", status: ON_HAND },
      { name: "Air pump", status: ON_HAND },
    ],
    note: "Dust control inside the airlock is not designed yet.",
    rects: [{ x0: 0, x1: 2.2, y0: 0, y1: 2.7 }],
    label: { x: 1.1, y: 1.35 },
    stop: "Airlock",
  },
  {
    id: "wash",
    floor: 1,
    name: "Wash",
    area: "5 m²",
    purpose: "Shower, toilet and dust rinse.",
    inside: "Toilet, corner shower, vanity, bath mat.",
    monitors: "Humidity after a shower.",
    adapts: "Air and light level.",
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
    purpose: "The stair to floor 2, built against the back wall so it does not stick out, with everyday crew storage.",
    inside: "A quarter-turn stair of 14 steps, four lockers under the flight and a four-locker wall beside the utility room.",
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
    inside: "Three equipment racks, a water tank, washer and dryer.",
    monitors: "Temperature and humidity from the DHT11.",
    adapts: "Fan and filter level, and it tells the crew if something drifts.",
    parts: [
      { name: "DHT11 sensor", status: ON_HAND },
      { name: "Fan and filter", status: PLANNED },
    ],
    rects: [{ x0: 7.9, x1: 10, y0: 0, y1: 3.2 }],
    label: { x: 8.95, y: 1.6 },
    stop: "Utility: life support",
  },
  {
    id: "workshop",
    floor: 1,
    name: "Workshop",
    area: "6 m²",
    purpose: "Repairs, tools, spares and 3D printing.",
    inside: "Workbench with a vise, pegboard, 3D printer, bin shelving, stool.",
    monitors: "Who is working and for how long.",
    adapts: "Bright light for focus, and a reminder to take a break.",
    note: "Next CAD revision: the workshop opens into the lab as one larger space.",
    rects: [{ x0: 10, x1: 12, y0: 0, y1: 3.2 }],
    label: { x: 11, y: 1.6 },
    stop: "Lab and workshop",
  },
  {
    id: "wardroom",
    floor: 1,
    name: "Wardroom → gym",
    area: "20 m² now, about 13 m² as the gym",
    purpose: "Shown here as the wardroom: dining table, meetings, downtime. It becomes the gym in the next CAD revision.",
    inside: "Now: dining table with four chairs, sofa, coffee table, rug. Next: treadmill, exercise bike, weights rack, mat.",
    monitors: "Workouts, and heart rate once we add a pulse sensor.",
    adapts: "More air and brighter light during exercise.",
    parts: [{ name: "Pulse sensor", status: PLANNED }],
    note: "The model still shows the wardroom. The wall shared with the galley moves in to make the gym smaller.",
    rects: [{ x0: 0, x1: 4.2, y0: 4.3, y1: 9 }],
    label: { x: 2.1, y: 6.7 },
    stop: "Gym",
  },
  {
    id: "galley",
    floor: 1,
    name: "Galley",
    area: "17 m² now, about 21 m² with dining",
    purpose: "The kitchen, at the center of the floor facing the stair.",
    inside: "Now: fridge, oven tower, pantry and a curved counter with cooktop and sink. Next: fittings along the walls like a modern home, with the dining table at the front.",
    monitors: "Meal times and who is at the table.",
    adapts: "Warm light at dinner and a quieter soundscape so people talk.",
    parts: [{ name: "LED zone and speaker", status: PLANNED }],
    note: "The model still shows the curved island counter.",
    rects: [{ x0: 4.2, x1: 7.8, y0: 4.3, y1: 9 }],
    label: { x: 6, y: 6.8 },
    stop: "Galley and dining",
  },
  {
    id: "lab",
    floor: 1,
    name: "Study and lab",
    area: "19 m²",
    purpose: "Science, desk work and first aid.",
    inside: "Two desks with monitors, bookshelf, lab bench with a microscope, first-aid cot, medical cabinet.",
    monitors: "Who is working and for how long.",
    adapts: "Cooler, brighter light for focus, and a reminder to take a break.",
    parts: [{ name: "LED zone", status: PLANNED }],
    rects: [{ x0: 7.8, x1: 12, y0: 4.5, y1: 9 }],
    label: { x: 9.9, y: 6.9 },
    stop: "Lab and workshop",
  },
  {
    id: "hall",
    floor: 1,
    name: "Gallery hall",
    area: "full width",
    purpose: "One passage that every room opens off, so no room is a dead-end box.",
    inside: "Rug, window seat, one plant, and a window at the far end.",
    rects: [{ x0: 0, x1: 12, y0: 2.7, y1: 4.5 }],
    label: { x: 6, y: 3.6 },
  },
  {
    id: "q1",
    floor: 2,
    name: "Crew quarters 1",
    area: "9.5 m²",
    purpose: "Private sleep and personal space. No window, for darkness and quiet.",
    inside: "Bed, nightstand and lamp, desk with a laptop, wardrobe. Accent color: coral.",
    monitors: "When this person goes to bed and gets up.",
    adapts: "Light that dims toward bedtime and rises in the morning, and their own sleep sounds.",
    parts: [
      { name: "LED loop · floor 2", status: ON_HAND },
      { name: "Speaker", status: PLANNED },
    ],
    rects: [{ x0: 1, x1: 3.7, y0: 0.2, y1: 3.7 }],
    label: { x: 2.35, y: 1.95 },
    stop: "Crew quarters",
  },
  {
    id: "q2",
    floor: 2,
    name: "Crew quarters 2",
    area: "9.5 m²",
    purpose: "Private sleep and personal space. No window, for darkness and quiet.",
    inside: "Bed, nightstand and lamp, desk with a laptop, wardrobe. Accent color: blue.",
    monitors: "When this person goes to bed and gets up.",
    adapts: "Light that dims toward bedtime and rises in the morning, and their own sleep sounds.",
    parts: [
      { name: "LED loop · floor 2", status: ON_HAND },
      { name: "Speaker", status: PLANNED },
    ],
    rects: [{ x0: 1, x1: 3.7, y0: 3.7, y1: 7.2 }],
    label: { x: 2.35, y: 5.45 },
    stop: "Learning in action",
  },
  {
    id: "q3",
    floor: 2,
    name: "Crew quarters 3",
    area: "9 m²",
    purpose: "Private sleep and personal space. No window, for darkness and quiet.",
    inside: "Bed, nightstand and lamp, desk with a laptop, wardrobe. Accent color: sage.",
    monitors: "When this person goes to bed and gets up.",
    adapts: "Light that dims toward bedtime and rises in the morning, and their own sleep sounds.",
    parts: [
      { name: "LED loop · floor 2", status: ON_HAND },
      { name: "Speaker", status: PLANNED },
    ],
    rects: [{ x0: 8.4, x1: 11, y0: 0.2, y1: 3.7 }],
    label: { x: 9.7, y: 1.95 },
    stop: "Crew quarters",
  },
  {
    id: "q4",
    floor: 2,
    name: "Crew quarters 4",
    area: "9 m²",
    purpose: "Private sleep and personal space. No window, for darkness and quiet.",
    inside: "Bed, nightstand and lamp, desk with a laptop, wardrobe. Accent color: mustard.",
    monitors: "When this person goes to bed and gets up.",
    adapts: "Light that dims toward bedtime and rises in the morning, and their own sleep sounds.",
    parts: [
      { name: "LED loop · floor 2", status: ON_HAND },
      { name: "Speaker", status: PLANNED },
    ],
    rects: [{ x0: 8.4, x1: 11, y0: 3.7, y1: 7.2 }],
    label: { x: 9.7, y: 5.45 },
    stop: "Crew quarters",
  },
  {
    id: "bath",
    floor: 2,
    name: "Bathroom",
    area: "6 m²",
    purpose: "One L-shaped bathroom for the floor, with its door off the stair landing.",
    inside: "Walk-in shower with a screen, double vanity, toilet, bath mat.",
    note: "One bathroom for four crew is an open question.",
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
    purpose: "Where the stair from floor 1 arrives. It leads to the lounge.",
    inside: "Guard rail around the stair opening, and a mat.",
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
    purpose: "Reading and conversation. The only door to the greenhouse is here.",
    inside: "Sectional sofa, coffee table, rug, bookshelf, two plants. Two windows on the front wall.",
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
    inside: "Crew plots, experiment beds, food crops, seedling racks, an aquaponics tank, hydroponic towers and two dwarf fruit trees. No furniture.",
    monitors: "Light and humidity for the plants.",
    adapts: "The grow lights, and it suggests garden time when someone’s stress is up.",
    parts: [{ name: "Grow-light pixels", status: PLANNED }],
    note: "Pressure, shielding and structural loads for a glazed greenhouse are not worked out.",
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
