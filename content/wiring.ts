import type { Status } from "./site";

/**
 * The breadboard view on the Electronics page.
 * Wiring follows our build sheet "Wiring v2" (October 27, 2026): 9 V adapter into the MB102,
 * ESP32 on laptop USB, LED data on GPIO 5, mist signal on GPIO 16.
 * The DHT11 and the air pump are owned but not in that sheet yet, so their leads are drawn dashed.
 * Drawing coordinates are in the diagram's own 980 x 600 space.
 */

export type WireColor = "power" | "ground" | "data" | "signal" | "usb" | "open";

export interface Wire {
  id: string;
  part: string;
  color: WireColor;
  from: string;
  to: string;
  /** start and end points, and how far each end's curve handle is pulled (down is positive) */
  a: readonly [number, number];
  b: readonly [number, number];
  bend: readonly [number, number];
  /** true for connections we have not decided yet */
  open?: boolean;
}

export interface WiringPart {
  id: string;
  name: string;
  status: Status;
  /** short line for the list */
  role: string;
  /** where it sits on the model */
  where: string;
  spot: { x: number; y: number; floor: 0 | 1 | 2 };
  view: "all" | "floor2" | "floor1";
  about: string;
  /** one line per connection, in plain words */
  hookup: readonly string[];
  caution?: string;
}

// Breadboard geometry shared by the drawing and the wire endpoints.
export const BOARD = {
  x0: 190, // first column
  pitch: 13,
  columns: 48,
  rails: { topPlus: 184, topMinus: 197, bottomPlus: 384, bottomMinus: 397 },
  rowsTop: [230, 243, 256, 269, 282], // a to e
  rowsBottom: [306, 319, 332, 345, 358], // f to j
} as const;
const col = (n: number) => BOARD.x0 + BOARD.pitch * (n - 1);

export const ESP32_PINS = { gnd: [330, 470], gpio5: [420, 470], gpio16: [470, 470], open: [380, 470] } as const;

export const PARTS: readonly WiringPart[] = [
  {
    id: "esp32",
    name: "ESP32-WROOM",
    status: "On hand",
    role: "The controller",
    where: "Console tray at the front of the board",
    spot: { x: 5.2, y: 10.4, floor: 0 },
    view: "all",
    about: "The 38-pin ESP32 lies beside the breadboard, not in it. It runs the firmware, keeps the safety limits, and talks to the laptop over USB.",
    hookup: ["USB cable to the laptop (power and data)", "GND to the − rail: the one link between the ESP32 and the 5 V side", "GPIO 5 to the LED strip’s data lead", "GPIO 16 to the mist board’s S pin"],
    caution: "Boot pins GPIO 0, 2, 12 and 15 are left unused.",
  },
  {
    id: "power",
    name: "MB102 power module",
    status: "On hand",
    role: "5 V for the rails",
    where: "On the end of the breadboard, in the console tray",
    spot: { x: 4.2, y: 10.4, floor: 0 },
    view: "all",
    about: "The MB102 pushes onto the end of the breadboard and feeds both pairs of rails. A 9 V wall adapter plugs into its jack, and both jumper caps sit on 5V.",
    hookup: ["9 V wall adapter into the barrel jack", "+5 V to the + rails and GND to the − rails, made by pushing the module onto the rail ends"],
    caution: "About 700 mA is the commonly quoted limit for this module. We have not measured ours, so only one large load runs at a time.",
  },
  {
    id: "leds",
    name: "WS2812B LED strip",
    status: "On hand",
    role: "The light loop",
    where: "Around the inside of the floor 2 wall",
    spot: { x: 6, y: 3.7, floor: 2 },
    view: "floor2",
    about: "One strip runs as a loop around the upper floor, just under the top of the wall. Every LED can be a different color, which is how the model shows day, evening, night and each person’s light.",
    hookup: ["Red lead (5V) to the + rail", "Black lead (GND) to the − rail", "Green lead (DI) into a free column, then a jumper from that column to GPIO 5", "Optional 330 Ω resistor in that column, between the two"],
    caution: "Brightness is capped in the code. The strip is powered from the rails, never from an ESP32 pin.",
  },
  {
    id: "mist",
    name: "Mist maker",
    status: "On hand",
    role: "Airlock purge",
    where: "Airlock, floor 1",
    spot: { x: 1.1, y: 1.35, floor: 1 },
    view: "floor1",
    about: "A small driver board with a ceramic disc that sits in a cap of water in the airlock. It has its own signal input, so the ESP32 switches it directly: high for mist, low for off.",
    hookup: ["S to GPIO 16", "V to the + rail", "G to the − rail", "HV goes to the disc and is already plugged in"],
    caution: "Do not extend or rewire the HV lead. Mist runs in short bursts, and the driver board and breadboard stay dry outside the habitat.",
  },
  {
    id: "dht11",
    name: "DHT11 sensor",
    status: "On hand",
    role: "Temperature and humidity",
    where: "Utility room (life support), floor 1",
    spot: { x: 8.95, y: 1.6, floor: 1 },
    view: "floor1",
    about: "A three-pin sensor module that reads the temperature and humidity in the life-support room.",
    hookup: ["V to the + rail", "G to the − rail", "S to an ESP32 pin we have not chosen yet"],
    caution: "Not in our wiring sheet yet, so its leads are dashed. Check the module’s voltage and pin order before wiring it.",
  },
  {
    id: "pump",
    name: "Air pump",
    status: "On hand",
    role: "Airlock air",
    where: "Airlock, floor 1",
    spot: { x: 1.5, y: 1.9, floor: 1 },
    view: "floor1",
    about: "A small pump that moves air through the airlock during a purge.",
    hookup: ["Needs a switch between it and the ESP32, such as the spare IRF520 module", "The pin and the switch are not decided yet"],
    caution: "Not in our wiring sheet yet. A motor must never be driven straight from an ESP32 pin.",
  },
  {
    id: "laptop",
    name: "Laptop",
    status: "On hand",
    role: "Dashboard and agent",
    where: "Beside the display board",
    spot: { x: 6, y: 10.8, floor: 0 },
    view: "all",
    about: "The laptop powers the ESP32 over USB, shows the dashboard, and will run the Aether agent. They talk over USB serial at 115200, one line at a time.",
    hookup: ["USB cable to the ESP32"],
  },
];

export const WIRES: readonly Wire[] = [
  { id: "adapter", part: "power", color: "power", from: "9 V adapter", to: "MB102 jack", a: [70, 290], b: [130, 290], bend: [0, 0] },
  { id: "usb", part: "laptop", color: "usb", from: "Laptop USB", to: "ESP32 USB", a: [700, 515], b: [562, 515], bend: [0, 0] },
  { id: "esp-gnd", part: "esp32", color: "ground", from: "ESP32 GND", to: "− rail", a: [...ESP32_PINS.gnd], b: [col(12), BOARD.rails.bottomMinus], bend: [-40, 40] },
  { id: "led-5v", part: "leds", color: "power", from: "Strip 5V (red)", to: "+ rail", a: [432, 66], b: [col(18), BOARD.rails.topPlus], bend: [40, -60] },
  { id: "led-gnd", part: "leds", color: "ground", from: "Strip GND (black)", to: "− rail", a: [432, 78], b: [col(21), BOARD.rails.topMinus], bend: [50, -50] },
  { id: "led-data", part: "leds", color: "data", from: "Strip DI (green)", to: "Column 26", a: [432, 72], b: [col(26), BOARD.rowsTop[0]], bend: [90, -70] },
  { id: "led-jumper", part: "leds", color: "data", from: "Column 26", to: "ESP32 GPIO 5", a: [col(26), BOARD.rowsTop[3]], b: [...ESP32_PINS.gpio5], bend: [150, -70] },
  { id: "mist-s", part: "mist", color: "signal", from: "ESP32 GPIO 16", to: "Mist board S", a: [...ESP32_PINS.gpio16], b: [868, 272], bend: [-50, 150] },
  { id: "mist-v", part: "mist", color: "power", from: "Mist board V", to: "+ rail", a: [868, 257], b: [col(45), BOARD.rails.topPlus], bend: [-10, -60] },
  { id: "mist-g", part: "mist", color: "ground", from: "Mist board G", to: "− rail", a: [868, 242], b: [col(47), BOARD.rails.topMinus], bend: [-10, -40] },
  { id: "dht-v", part: "dht11", color: "power", from: "DHT11 V", to: "+ rail", a: [222, 112], b: [col(4), BOARD.rails.topPlus], bend: [30, -30], open: true },
  { id: "dht-g", part: "dht11", color: "ground", from: "DHT11 G", to: "− rail", a: [208, 112], b: [col(2), BOARD.rails.topMinus], bend: [40, -30], open: true },
  { id: "dht-s", part: "dht11", color: "open", from: "DHT11 S", to: "ESP32 pin, not decided", a: [236, 112], b: [...ESP32_PINS.open], bend: [330, -90], open: true },
  { id: "pump", part: "pump", color: "open", from: "Air pump", to: "Switch and pin, not decided", a: [862, 505], b: [640, 440], bend: [0, 40], open: true },
];
