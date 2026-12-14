import type { Status } from "./site";

export interface Revision {
  topic: string;
  before: string;
  after: string;
}

/** What changed from version 1 (shown at PDR) to version 2. */
export const REVISION_LOG: readonly Revision[] = [
  { topic: "Scale", before: "1:30", after: "1:20, so the model fills the 2 ft × 2 ft board" },
  { topic: "Rooms", before: "Bare rooms", after: "Furnished rooms that feel like a home" },
  { topic: "Greenhouse", before: "Small pod on the side", after: "Working garden wrapped around floor 2, enclosed in full-height glazing" },
  { topic: "Roof", before: "Plain cap", after: "Stepped roof with a gridded skylight, and a flat glass roof over the greenhouse" },
  { topic: "Night", before: "Nothing", after: "Night shell that covers the top-floor glass and carries solar panels" },
  { topic: "Moving around", before: "Ladder; airlock through the wash room", after: "Stair built into the back wall; airlock opens to the main hall" },
];

export interface Room {
  name: string;
  area: string;
  purpose: string;
}

/** Floor 1 with the December 6 changes (gym, bigger galley, open lab). */
export const FLOOR1_ROOMS: readonly Room[] = [
  { name: "Airlock", area: "6 m²", purpose: "Entry, suits on and off, dust held here. Opens to the main hall." },
  { name: "Wash", area: "5 m²", purpose: "Shower, toilet, dust rinse." },
  { name: "Stair and lockers", area: "10 m²", purpose: "Stair to floor 2 built against the back wall, with everyday crew storage under it." },
  { name: "Utility", area: "7 m²", purpose: "Life support (air, water) and laundry." },
  { name: "Gallery hall", area: "full width", purpose: "One passage that every room opens off, with a window at the far end." },
  { name: "Gym", area: "about 13 m²", purpose: "Treadmill, exercise bike, weights rack and mat. It replaces the old wardroom." },
  { name: "Galley and dining", area: "about 21 m²", purpose: "Kitchen fittings along the walls like a modern home, with the dining table at the front." },
  { name: "Lab and workshop", area: "about 28 m²", purpose: "One open space for science, desks, repairs and first aid." },
];

export const FLOOR2_ROOMS: readonly Room[] = [
  { name: "Crew quarters 1–4", area: "9–9.5 m² each", purpose: "Private sleep and personal space: bed, desk, wardrobe. No windows, for darkness and quiet." },
  { name: "Bathroom", area: "6 m²", purpose: "Walk-in shower, double vanity, toilet. Door off the stair landing." },
  { name: "Landing", area: "3 m²", purpose: "Where the stair arrives; leads to the lounge." },
  { name: "Quiet lounge", area: "20 m²", purpose: "Reading and conversation. The only door to the greenhouse is here." },
];

export interface GreenhouseZone {
  zone: string;
  what: string;
}

export const GREENHOUSE_ZONES: readonly GreenhouseZone[] = [
  { zone: "Crew plots", what: "One personal bed per crew member, marked in that person’s room color." },
  { zone: "Experiment beds", what: "Regolith-simulant against normal soil, sealed growth chambers, a dwarf grain trial." },
  { zone: "Food crops", what: "Leafy greens, tomatoes, dwarf wheat, root crops." },
  { zone: "Seedling racks", what: "Two three-tier racks with trays and grow-light bars." },
  { zone: "Aquaponics tank", what: "Fish below, greens on top." },
  { zone: "Hydroponic towers", what: "A row of five towers." },
  { zone: "Fruit trees", what: "Two dwarf trees in pots." },
];

export interface Feature {
  name: string;
  status: Status;
  text: string;
}

export const V2_FEATURES: readonly Feature[] = [
  {
    name: "Stepped roof",
    status: "Proposed",
    text: "Ten stepped rings rise over the upper floor to a flat skylight with a grid of bars. A flat glass roof on a thin frame covers the greenhouse around it. With the roof on, the habitat is about 7.2 m tall (360 mm on the model).",
  },
  {
    name: "Viewing glass",
    status: "Proposed",
    text: "The windows, the atrium skylight and the greenhouse canopy would use fused silica, or a related glass such as aluminosilicate, in layered panes. Fused silica stays clear and barely changes size through large temperature swings, which is why it is used for spacecraft windows. Pane thickness, the number of layers and radiation shielding are not designed yet.",
  },
  {
    name: "Night shell",
    status: "Concept",
    text: "A shell that closes over the top-floor glass at night. Its outer face carries solar panels, so it can also be used during parts of the day when needed, and it can be switched on and off. The mechanism and power numbers are not designed yet.",
  },
  {
    name: "Lift-off presentation",
    status: "Proposed",
    text: "The model opens like a dollhouse: the crown roof lifts off, then floor 2 with its greenhouse lifts off floor 1, so judges can look into every room.",
  },
  {
    name: "Cargo and set-up",
    status: "Proposed",
    text: "For launch, a 12 × 5 m furnished core with two side floors folded up against it and the upper floor packed flat on top. On the Moon the side floors fold down, the upper floor inflates, the greenhouse unfolds and the roof goes on.",
  },
  {
    name: "Outside panels",
    status: "Proposed",
    text: "The lower floor is closed on all four sides and finished in white panels with service vents and marker lights. On the model these details are painted or added on; the printed walls are plain.",
  },
  {
    name: "Scandinavian palette",
    status: "Proposed",
    text: "Matte white walls, pale birch floors, light oak, and soft blue, blush, sage and ochre accents, one accent per crew room. This changes colors only, not the layout.",
  },
];

export interface ModelFact {
  label: string;
  value: string;
}

export const MODEL_FACTS: readonly ModelFact[] = [
  { label: "Scale", value: "1:20 (1 m real = 50 mm on the model)" },
  { label: "Footprint", value: "600 × 450 mm on a 609.6 × 609.6 mm board" },
  { label: "Height", value: "360 mm to the top of the skylight" },
  { label: "Each floor", value: "140 mm tall (5 mm slab + 135 mm walls)" },
  { label: "Print pieces", value: "18 pieces (6 per floor, 6 for the roof) plus a 2-piece skylight grid, with snap joints and pegs" },
  { label: "Printer", value: "Bambu A1 (the pieces do not fit the A1 mini)" },
    ];

export interface VersionEntry {
  version: string;
  when: string;
  what: string;
}

export const VERSION_HISTORY: readonly VersionEntry[] = [
  { version: "1:50 study", when: "Sep 24", what: "First dimension study." },
  { version: "Options A, B, C", when: "Oct 4", what: "Clamshell dome, lift-stack terrace and ribbed vault. Design A chosen; decks corrected to 1:30." },
  { version: "Design A v2", when: "Oct 4", what: "77 snap-fit pieces." },
  { version: "Design A v3", when: "Oct 4", what: "Merged into 42 bigger pieces." },
  { version: "Design A v4", when: "Oct 6", what: "21 pieces, smooth regolith-dome shell, looser 2.2 mm snaps. This is the model we showed at PDR." },
  { version: "Version 2", when: "Nov 13 on", what: "Full rework at 1:20: both floors redesigned and furnished, wrap-around greenhouse, crown roof." },
  { version: "Version 2, floor 1 update", when: "Dec 6", what: "Gym replaces the wardroom, the galley grows and gains the dining table, and the workshop opens into the lab." },
  { version: "Revision 13", when: "Dec 13", what: "Realistic design study: closed, paneled lower floor, greenhouse enclosed in glass, stepped roof with a gridded skylight, and detailed furniture and plants. The CAD model and print pieces now follow this shape." },
];

export const OPEN_ITEMS: readonly string[] = [
  "Nothing has been printed yet. The print pieces have snap joints and pegs that still need a test print.",
  "The furniture list and the drawing sheets still describe the layout before revision 13.",
  "The realistic view is a design study with pre-rendered lighting. Its screens, equipment and the lunar landscape are illustrative.",
  "Dust control inside the airlock, now that it opens to the hall.",
  "One bathroom for four crew on floor 2.",
  "Pressure, shielding and structural loads for a glazed greenhouse on the floor-1 roof, including pane thickness for the fused silica glass.",
  "At 1:20 there is no room on the board for the regolith shell that version 1 had.",
  "Room sizes and the stair have not been checked against NASA-STD-3001 or lunar-gravity guidance.",
];
