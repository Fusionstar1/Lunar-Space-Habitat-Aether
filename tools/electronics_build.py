"""Writes public/realistic/electronics.json: where every electronic part sits in each room and what it checks.

One file feeds both views of the Habitat page: the CAD view (content/roomElectronics.ts imports it) and the realistic
tour (public/realistic/index.html fetches it). Edit the tables below and run:  python3 tools/electronics_build.py

Positions are meters in the plan frame both views share: x from the airlock end, y from the back wall, z above that floor.
Statuses use the site's own words: "On hand" (the team owns the part), "Planned", "Concept" (an idea, nothing chosen).
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PARTS = {
    "esp32": ("ESP32-WROOM controller", "On hand", "controller"),
    "power": ("MB102 power module and 9 V adapter", "On hand", "power"),
    "laptop": ("Laptop (dashboard and agent)", "On hand", "controller"),
    "mosfet": ("IRF520 MOSFET module (spare)", "On hand", "driver"),
    "dht11": ("DHT11 temperature and humidity sensor", "On hand", "sensor"),
    "mist": ("Mist maker with driver board", "On hand", "actuator"),
    "pump": ("Air pump", "On hand", "actuator"),
    "ledloop": ("WS2812B LED loop", "On hand", "actuator"),
    "ledzone": ("LED zone (WS2812B pixels)", "Planned", "actuator"),
    "grow": ("Grow-light pixels", "Planned", "actuator"),
    "speaker": ("Speaker", "Planned", "actuator"),
    "fan": ("Circulation fan and filter", "Planned", "actuator"),
    "duct": ("Air duct and fan between the floors", "Planned", "actuator"),
    "co2": ("CO₂ sensor", "Planned", "sensor"),
    "pulse": ("Pulse sensor", "Planned", "sensor"),
    "band": ("Wearable band", "Concept", "sensor"),
    "camera": ("Check-in camera", "Concept", "sensor"),
    "stake": ("Trial-bed sensor stakes", "Concept", "sensor"),
}

P = []  # placements


def add(part, room, floor, pos, where, does, checks, agent, model):
    P.append(dict(id=f"{room}-{part}-{sum(1 for q in P if q['room'] == room and q['part'] == part) + 1}", part=part, room=room, floor=floor,
                  pos=pos, where=where, does=does, checks=checks, agent=agent, model=model))


def led_zone(room, floor, pos, where, scene):
    add("ledzone", room, floor, pos, where,
        "A short run of addressable RGB pixels in the ceiling line. Each pixel mixes red, green and blue, so the room can go from cool white to warm amber and dim smoothly.",
        "It measures nothing; it is an output. What gets checked is the result: after a light change, did this crew member leave it, turn it down or switch it off?",
        f"{scene} A manual change by the crew always wins, and the agent learns from it.",
        "Planned: a cut length of the same WS2812B strip under the wall top of this room, on its own data pin. Not wired yet; pin not chosen.")


def speaker(room, floor, pos, where, scene):
    add("speaker", room, floor, pos, where,
        "Plays the room's soundscape: a steady tuned hum laid over fan and machine noise so it reads as one calm sound, and sleep sounds at night.",
        "It measures nothing. The check is behavioral: volume and scene changes the crew makes by hand are logged, so the agent can tell which sounds this person keeps and which they switch off.",
        scene,
        "Planned: no speaker or amplifier has been chosen and no pin is assigned. The tone set is the team's research topic and has not been tested.")


def camera(room, floor, pos, where, who):
    add("camera", room, floor, pos, where,
        "A small camera that turns a face into a few numbers on board and then throws the picture away: blink rate, how long the eyes stay closed, yawns, brow tension, head position, and pulse estimated from skin color.",
        "Signs of tiredness and change from that person's own usual. It does not read emotions and it cannot tell why a number moved. No video is stored or sent. Each person agrees to it and can switch it off.",
        f"{who} It is never used alone: the agent waits for a second signal or asks at check-in before it changes anything.",
        "Idea only. No camera is in the parts list and nothing is tested. There are none in the crew quarters, the wash room or the bathroom.")


# ---------------------------------------------------------------- floor 1
add("mist", "airlock", 1, [1.19, 1.70, 0.06], "Under the slatted floor insert in front of the three suit docks",
    "An ultrasonic disc on a small driver board turns water into a visible cool mist. On the model it stands for the airlock's dust-control step: the mist shows dust being knocked out of the air before the inner hatch opens.",
    "It is an actuator, so it measures nothing. What is tested is the purge sequence: mist on, pump on, both off again within the time limit. The ESP32 enforces a maximum burst length no matter what it is asked to do.",
    "The agent can call a purge when someone comes in from the surface. It can only ask for a burst; the length limit lives in the ESP32, outside the agent.",
    "On hand. Signal pin to ESP32 GPIO 16, power from the 5 V rail. The disc needs a small water cup under the airlock floor; that pocket is not in the print pieces yet.")
add("pump", "airlock", 1, [1.15, 2.60, 0.25], "Inside the low dust-control bench on the hall side of the airlock",
    "A small air pump that pushes air through the airlock during a purge, so the mist and the air it carries move toward the filter instead of into the hall.",
    "Nothing is measured here. The test is whether air visibly moves the mist during the purge, and that the pump never runs at the same time as another large load on the power module.",
    "Runs with the mist maker as one purge step. Only one large load runs at a time.",
    "On hand. Its control pin is not decided, and it will need a switch part (the spare IRF520 module or a relay) because an ESP32 pin cannot power a motor directly.")
led_zone("airlock", 1, [1.2, 1.2, 2.6], "Ceiling strip above the suit docks", "During a purge the light can show the state of the airlock: one color while the air is being cleaned, another when it is clear to open the inner hatch.")
speaker("airlock", 1, [0.6, 2.3, 2.5], "High on the wall beside the outer hatch", "A short tone can mark the start and end of a purge. Pump noise here is masked like the other machine noise.")

led_zone("wash", 1, [3.2, 1.4, 2.6], "Ceiling above the vanity", "Bright and neutral by day, low and warm at night so a late visit does not wake the body up.")
speaker("wash", 1, [2.6, 2.3, 2.5], "Ceiling by the door", "Low masking sound only. No cameras and no body sensors are planned for this room.")

led_zone("stair", 1, [5.9, 1.45, 2.53], "Strip along the stair wall above the lockers", "Follows the day rhythm of the hall and lights the treads before someone climbs at night.")
speaker("stair", 1, [6.9, 2.2, 2.5], "Ceiling at the foot of the flight", "Carries the hall's soundscape up the stair so the change between floors is gradual.")

led_zone("hall", 1, [5.98, 3.68, 2.54], "Ceiling strips down the middle of the gallery", "The hall sets the day rhythm for the whole work floor: cool and bright in the morning, warmer toward evening.")
speaker("hall", 1, [3.0, 3.7, 2.5], "Ceiling near the gym door", "A steady background that hides the fans in the utility room next door.")

add("dht11", "utility", 1, [8.54, 0.92, 1.45], "On the front of the middle life-support rack, in the path of the returning air",
    "Reads air temperature and relative humidity. Inside it are a humidity-sensitive element and a small thermistor; it sends both numbers over one data wire.",
    "Whether the habitat's air is drifting warm or damp compared with what this crew normally keeps. Typical limits for this part are about 0 to 50 °C within ±2 °C and 20 to 90 % humidity within ±5 %, at most one reading a second (from the usual datasheet; check the one that came with the part). It is a coarse sensor: good for trends, not for fine control.",
    "This is the only environmental sensor the team owns today. The agent watches the trend, steps the fan and filter when the air drifts, and tells the crew what it changed and why.",
    "On hand. Its data pin is not decided. It needs 3.3 V, ground and one data line with a pull-up resistor (many DHT11 boards have one built in).")
add("co2", "utility", 1, [9.17, 0.92, 1.45], "On the right-hand rack, beside the return duct",
    "Would read carbon dioxide in the air in parts per million. Four people in a sealed habitat raise CO₂ quickly, and high CO₂ causes headaches and poor concentration, so it is the main sign of stale air.",
    "Whether the air needs more cleaning. The version 1 paper design used 800 ppm held for 30 seconds as the point to step things up and 700 ppm as the point to relax again; those numbers were never tested.",
    "Would let the agent tell 'the air is stale' apart from 'the room is warm', which the DHT11 alone cannot do.",
    "Planned. No sensor has been chosen or bought. A true CO₂ sensor (NDIR or photoacoustic type) is needed; cheap gas sensors that only estimate CO₂ would not stand up to a judge's question.")
add("fan", "utility", 1, [8.0, 1.9, 1.7], "On top of the buffer tank, where the return duct meets the racks",
    "Pulls stale air from the rooms through a filter and sends clean air back out. On the model a small 5 V fan stands in for the whole air loop.",
    "Nothing is measured by the fan itself. Its effect is checked with the DHT11 (and later the CO₂ sensor): after the fan steps up, do the readings come back toward normal?",
    "The agent sets the fan level from the air readings and from who is in which room. It reports every change.",
    "Planned. No fan is on hand. The spare IRF520 module on the control tray is kept to switch it.")
led_zone("utility", 1, [8.6, 1.8, 2.6], "Ceiling over the service aisle", "Plain work light. It can flag the rack that needs attention.")
speaker("utility", 1, [9.3, 2.6, 2.5], "Above the door", "This room is the main noise source, so the masking tone is tuned to its fans first.")

led_zone("lab", 1, [9.9, 6.5, 2.6], "Ceiling over the wet bench and the first-aid cot", "Cooler, brighter light for focus during lab work; softer over the cot when it is in use.")
led_zone("lab", 1, [10.7, 1.6, 2.6], "Ceiling over the workshop bench", "Strong, even task light at the vise bench and the printer.")
speaker("lab", 1, [9.9, 5.2, 2.5], "Ceiling at the lab entrance", "Quiet focus sound, and a spoken reminder to take a break after a long stretch.")
add("pulse", "lab", 1, [8.45, 8.3, 0.8], "On the left study desk, beside the keyboard: the check-in station",
    "A fingertip pulse sensor shines a light into the skin and reads how much comes back; each heartbeat changes that slightly. From the wave it gets heart rate, and with a clean signal the beat-to-beat timing.",
    "Resting heart rate at the daily check-in, compared with that person's own usual, alongside the mood they type in. One raised reading means little; a change that lasts several days, together with the typed check-in, is what the agent looks for.",
    "It is the body signal for the daily check-in. The agent uses it as support for what the person says, never instead of it, and it never names a condition.",
    "Planned. No sensor is bought. On the model the check-in runs on the laptop beside the board, with stress typed in by hand.")
camera("lab", 1, [9.5, 4.6, 2.3], "Above the lab door, facing the benches", "In the site's example, crew member B shows tiredness signs here, so the lab light goes brighter and cooler, the fan steps up and the agent suggests a break.")

add("pulse", "gym", 1, [1.98, 5.61, 1.24], "On the handlebar of the exercise cycle",
    "A grip pulse sensor that reads heart rate through the hands while riding.",
    "Heart rate during exercise and how quickly it comes back down afterwards (recovery), compared with that person's earlier sessions. These readings are kept apart from the stress signals, because to a sensor exercise looks exactly like stress.",
    "The agent uses it to pace the session lighting and fan, and to notice a slow change in fitness over weeks. It does not count gym readings as stress.",
    "Planned. No sensor is bought and no pin is chosen.")
led_zone("gym", 1, [1.5, 6.5, 2.6], "Ceiling strip over the treadmill and cycle", "Bright and cool during a session, then it eases down for the cool-down.")
speaker("gym", 1, [0.6, 8.4, 2.5], "Front corner above the stretch mat", "Workout sound during a session; the masking hum covers the treadmill for the rooms next door.")
camera("gym", 1, [2.3, 4.5, 2.3], "Above the gym door", "In the site's example, crew member C has a raised pulse and a tense brow here. The camera cannot tell exercise from strain, so the agent waits and asks at check-in.")

led_zone("galley", 1, [5.43, 7.52, 2.0], "The three pendant lights over the dining table", "Warm light at meal times to make the table the social center; brighter task light along the counters while cooking.")
speaker("galley", 1, [5.43, 8.7, 2.3], "Above the banquette, under the wall screen", "Soft background at meals. This is also where a group prompt would be spoken, such as a shared-meal reminder.")
camera("galley", 1, [5.4, 4.5, 2.3], "Above the galley opening, facing the table", "In the site's example, crew member A reads as normal here, so nothing changes.")

# ---------------------------------------------------------------- floor 2
CREW = {"q1": ("coral", [1.2, 2.0], [1.75, 1.0], [3.0, 0.75]), "q2": ("blue", [1.2, 5.6], [1.75, 6.6], [3.0, 6.7]),
        "q3": ("sage", [10.8, 2.0], [10.25, 1.0], [9.0, 0.75]), "q4": ("mustard", [10.8, 5.2], [10.25, 6.1], [9.0, 6.7])}
LOOP_DOES = ("One continuous strip of addressable RGB pixels around the top of the upper-floor wall. Every pixel is set on its own, so each room's stretch of the loop "
             "can have its own color and brightness.")
LOOP_MODEL = ("On hand: the WS2812B strip. Data to ESP32 GPIO 5 (a 330 Ω resistor in the data line is optional), power from the 5 V rail, never from an ESP32 pin. "
              "Brightness is capped in firmware. The channel that holds the strip at the wall top is not in the print pieces yet.")
for room, (color, loop, spk, desk) in CREW.items():
    add("ledloop", room, 2, loop + [2.6], "This room's stretch of the loop, along the top of the outer wall",
        LOOP_DOES, "It measures nothing. What is checked is this person's response: when they dim it, brighten it or switch it off by hand, that is logged as their preference.",
        "Dims toward this person's own bedtime and rises before they wake. The agent learns the times from their manual changes, so each of the four rooms ends up different.", LOOP_MODEL)
    speaker(room, 2, spk + [1.9], "In the headboard panel above the pillow", "This person's own sleep sounds at night, at the volume they chose. They can change the scene or turn it off, and the agent remembers.")
    add("band", room, 2, desk + [0.8], f"Charging spot on the desk; worn on the wrist the rest of the time ({color} band)",
        "A wrist band that would read pulse, beat-to-beat timing, skin temperature, sleep and movement through the day and night.",
        "Each person's own usual, and several signals moving together rather than one odd reading: for example shorter sleep, a higher resting pulse and less movement over several days.",
        "Would give the agent a body signal between check-ins. Data stays on board, the person can switch the band off, and it supports the crew without diagnosing.",
        "Concept. No device is chosen or bought.")

add("ledloop", "bath", 2, [4.5, 0.45, 2.6], "Along the top of the back wall", LOOP_DOES,
    "It measures nothing. No cameras or body sensors are planned for this room.", "Low and warm at night so a visit does not wake the body up; bright and neutral in the morning.", LOOP_MODEL)
speaker("bath", 2, [5.5, 2.6, 2.5], "Ceiling near the door", "Low masking sound only.")
add("ledloop", "landing", 2, [7.7, 0.45, 2.6], "Along the top of the back wall above the stair", LOOP_DOES,
    "It measures nothing.", "A soft guide light at night so the stair can be used without waking the floor.", LOOP_MODEL)
add("ledloop", "lounge", 2, [6.0, 7.05, 2.6], "Along the top of the front wall, above the greenhouse door",
    LOOP_DOES, "It measures nothing. The crew's manual changes in the lounge are the feedback.",
    "Follows the evening: neutral in the day, warmer and lower as the floor winds down. It is paired with the grow lights outside so the two do not fight.", LOOP_MODEL)
speaker("lounge", 2, [8.2, 4.05, 0.75], "In the media cabinet under the wall screen", "Quiet evening sound for reading and talking, and private call audio at the wall screen.")
camera("lounge", 2, [5.48, 3.15, 2.2], "Above the wall screen by the landing", "In the site's example, crew member D has switched the camera off here, and the agent respects that.")

for i, pos in enumerate(([2.61, 7.42, 1.4], [3.59, 7.42, 1.4], [6.0, 8.52, 2.5], [0.14, 4.0, 2.22], [11.86, 4.0, 2.22])):
    add("grow", "greenhouse", 2, pos, ["Light bars in the left seed rack", "Light bars in the right seed rack", "Overhead bars above the aquaponics tank and the front beds",
                                        "Light line over the crew plots", "Light line over the trial beds"][i],
        "Pixels set to a red, blue and white mix that plants use for growth. They run on a day and night schedule of their own.",
        "They measure nothing. Plant growth under them is the test, and that has not been run: crop choices and yields on this site are examples.",
        "The agent keeps the grow-light schedule in step with the house lights, so the lounge is not lit pink late at night, and it can suggest garden time as a break.",
        "Planned: cut lengths of the WS2812B strip on their own data pin. Not wired; pin not chosen.")
add("duct", "greenhouse", 2, [7.0, 7.4, 2.4], "Above the lounge door, where the greenhouse air meets the house air",
    "A duct and small fan that move air between the greenhouse and the rooms: stale, CO₂-rich air goes to the plants and fresher air comes back through the filter.",
    "Nothing directly. With a CO₂ sensor in the utility room, the test would be whether CO₂ falls faster with the duct fan on. The plants support life support; they do not replace it, and no flow or oxygen numbers have been calculated.",
    "The agent would open this loop when the house air is stale and the lights are on in the greenhouse.",
    "Planned. No fan or duct is in the parts on hand, and the path between the floors is not in the print pieces.")
add("stake", "greenhouse", 2, [11.73, 3.8, 0.68], "One stake in each of the five trial beds",
    "Marker stakes that show where a sensor would go in each comparison bed.",
    "Not decided. Soil moisture or light at leaf height are the obvious candidates; the team has not picked one.",
    "Would let the agent compare the trial beds and remind the crew when one needs care.",
    "Concept. Shown in the model as plain stakes.")

# ---------------------------------------------------------------- control tray (outside the rooms)
add("esp32", "console", 0, None, "On the breadboard in the control tray, in front of the model",
    "The controller. It reads the sensors, drives the lights, mist maker and pump, and keeps the safety limits (mist burst length, LED brightness cap).",
    "Every reading and every command passes through it. It sends one line of data a second to the laptop and takes commands back.",
    "The agent on the laptop decides; the ESP32 checks the request against its limits and then acts.", "On hand. USB serial to the laptop at 115200.")
add("power", "console", 0, None, "On the end of the breadboard", "Turns the 9 V wall adapter into the 5 V and 3.3 V rails the parts run on.",
    "Only one large load (mist, pump or bright LEDs) runs at a time so the module is not overloaded.", "None; it is power only.", "On hand, with its 9 V wall adapter.")
add("laptop", "console", 0, None, "Beside the board", "Runs the dashboard, the daily check-in and the agent.",
    "The typed check-in (how the person says they feel) is the strongest signal the system has. In the team's own test, biasing that one input dropped the classifier from 0.83 to 0.54 accuracy on simulated data, which is why it is always paired with other signals.",
    "This is where the agent's brain, learner and memory would run, with no internet needed.", "On hand. The agent itself is planned, not built.")
add("mosfet", "console", 0, None, "Spare, in the control tray", "An electronic switch that lets a small ESP32 pin turn a larger load on and off.",
    "Nothing; it is a driver.", "Kept for the circulation fan or the air pump.", "On hand, not in use.")

PANO_ROOMS = {0: ["airlock"], 1: ["wash"], 2: ["stair", "hall"], 3: ["utility"], 4: ["lab"], 5: ["gym"], 6: ["galley"], 7: ["lab"], 8: ["lab"], 9: ["bath"],
              10: ["q1"], 11: ["q2"], 12: ["q3"], 13: ["q4"], 14: ["lounge"], 15: ["lounge"], 16: ["greenhouse", "lounge"], 17: ["greenhouse"], 18: ["greenhouse"],
              19: ["greenhouse"], 20: ["greenhouse"], 21: ["console"], 22: ["console"]}
# camera position of each 360° view (meters, same frame), from the revision 13 model
EYES = {0: [1.707, 2.354, 1.441], 1: [3.04, 2.89, 1.58], 2: [4.29, 3.79, 1.56], 3: [8.51, 2.59, 1.52], 4: [10.38, 2.96, 1.58], 5: [2.4, 8.24, 1.63],
        6: [5.45, 4.02, 1.64], 7: [9.32, 4.57, 1.59], 8: [10.55, 6.94, 1.54], 9: [6.94, 2.61, 1.58], 10: [3.04, 3.28, 1.55], 11: [3.55, 5.3, 1.5],
        12: [8.44, 2.51, 1.57], 13: [8.47, 5.07, 1.56], 14: [7.34, 3.8, 1.56], 15: [6.15, 5.98, 1.48], 16: [6, 6.43, 1.57], 17: [3.32, 8.18, 1.39],
        18: [0.699, 6.88, 1.61], 19: [11.32, 6.92, 1.55], 20: [7.07, 8.06, 1.51]}
ROOM_NAMES = {"airlock": "Airlock", "wash": "Wash", "stair": "Stair and lockers", "hall": "Gallery hall", "utility": "Utility", "lab": "Lab and workshop", "gym": "Gym",
              "galley": "Galley and dining", "q1": "Crew quarters 1", "q2": "Crew quarters 2", "q3": "Crew quarters 3", "q4": "Crew quarters 4", "bath": "Bathroom",
              "landing": "Stair landing", "lounge": "Quiet lounge", "greenhouse": "Greenhouse", "console": "Control tray"}

out = dict(
    note="Planned placement. Nothing here has been wired or tested; sensor limits are typical datasheet values to be checked against the actual parts.",
    parts={k: dict(name=n, status=s, kind=kind) for k, (n, s, kind) in PARTS.items()},
    rooms=ROOM_NAMES, placements=P, panoRooms={str(k): v for k, v in PANO_ROOMS.items()}, eyes={str(k): v for k, v in EYES.items()},
)
path = os.path.join(ROOT, "public", "realistic", "electronics.json")
json.dump(out, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(P), "placements ->", path)
