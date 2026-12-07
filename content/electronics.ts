import type { Status } from "./site";

export interface Part {
  part: string;
  where: string;
  job: string;
  pin: string;
  status: Status;
}

export const PARTS: readonly Part[] = [
  { part: "ESP32-WROOM (38-pin)", where: "Console tray", job: "Controller. Talks to the laptop over USB.", pin: "—", status: "On hand" },
  { part: "MB102 power module + 9 V adapter", where: "Console tray", job: "5 V power for the breadboard.", pin: "—", status: "On hand" },
  { part: "WS2812B LED strip", where: "Floor 2 wall loop", job: "Multi-color lighting that follows the day and the crew.", pin: "GPIO 5", status: "On hand" },
  { part: "Mist maker (driver board)", where: "Airlock", job: "Shows the airlock air being cleaned. Driven straight from the ESP32.", pin: "GPIO 16", status: "On hand" },
  { part: "Air pump", where: "Airlock", job: "Moves air through the airlock.", pin: "Not decided", status: "On hand" },
  { part: "DHT11 sensor", where: "Utility room (life support)", job: "Temperature and humidity.", pin: "Not decided", status: "On hand" },
  { part: "IRF520 MOSFET module", where: "Spare", job: "Kept for a future fan.", pin: "—", status: "On hand" },
  { part: "Laptop", where: "Beside the board", job: "Runs the dashboard and the agent.", pin: "USB serial, 115200", status: "On hand" },
  { part: "Circulation fan and filter", where: "Utility room", job: "The air loop.", pin: "—", status: "Planned" },
  { part: "Speakers", where: "Every room", job: "The soundscape.", pin: "—", status: "Planned" },
  { part: "Grow-light pixels", where: "Greenhouse", job: "Grow lights paired with the house lights.", pin: "—", status: "Planned" },
  { part: "LED zones", where: "Floor 1 rooms", job: "Room-by-room lighting downstairs.", pin: "—", status: "Planned" },
  { part: "Pulse and CO₂ sensors", where: "Check-in station, utility room", job: "Crew and air signals.", pin: "—", status: "Planned" },
];

export interface LoopStep {
  step: string;
  habitat: string;
  parts: string;
}

export const LOOP: readonly LoopStep[] = [
  { step: "Sense", habitat: "Body, mood and surroundings", parts: "DHT11 sensor; laptop check-in with stress typed in. Pulse and CO₂ sensors next." },
  { step: "Understand", habitat: "Each person’s own normal. Advice, not diagnosis.", parts: "ESP32 board and the laptop dashboard." },
  { step: "Respond", habitat: "Light, air and sound", parts: "LED strip, mist maker and air pump." },
];

export interface StateRow {
  state: string;
  lighting: string;
  other: string;
  when: string;
}

/** The rule-based controller from version 1. Designed on paper; never wired. */
export const STATES: readonly StateRow[] = [
  { state: "Normal", lighting: "Neutral white, moderate brightness", other: "—", when: "Default" },
  { state: "Elevated", lighting: "Warm amber, fades in over 10 s", other: "Fan on low", when: "CO₂ above 800 ppm, temperature above 24 °C, or stress above 0.6, held for 30 s" },
  { state: "Recovery", lighting: "Back to neutral over 60 s", other: "One soft tone", when: "CO₂ below 700 ppm and stress below 0.4" },
  { state: "Alert", lighting: "Blue/white pulse", other: "Dashboard banner", when: "Pressure or CO₂ out of range" },
];

export const WIRING_NOTES: readonly string[] = [
  "The breadboard holds only the ESP32 and the control parts. Sensors and actuators sit in their own rooms and are wired back to the tray.",
  "The LED strip runs from 5 V, never from the ESP32’s own pin, and its brightness is capped in firmware.",
  "Only one large load runs at a time (mist, pump or bright LEDs) so the power module is not overloaded.",
  "3.3 V data driving 5 V LEDs can need a level shifter. If the first pixels flicker, that is why.",
];
