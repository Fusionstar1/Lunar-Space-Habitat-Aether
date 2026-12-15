"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { FloorId } from "@/content/rooms";
import { floorHref, mapRooms, roomHref, shortRoomName } from "@/lib/roomLink";
import { SPRING } from "./motion";
import { Planets } from "./Planets";

/**
 * The top of the home page: a map that fills the first screen. The Moon sits at the bottom with the habitat on it,
 * the other pages are stops around it, and the sun medallion, five planets and a faint chart texture sit behind. Positions and sizes are pixels on a 1480 × 832 map, turned into percentages and container
 * units so the whole thing scales as one piece.
 *
 * The thin line design behind the stops is a picture (public/assets/map-lines.svg) drawn by tools/map_lines.py.
 * Links on the map always use the light-speed jump (data-switch="warp").
 * If you move a stop here, change it there too and run that script again, or lines will run through the circles.
 */

const MAP = { width: 1480, height: 832 } as const;


interface Stop {
  href: string;
  scene: string;
  name: string;
  about: string;
  x: number;
  y: number; // center of the circle
  size: number; // circle width on the map
  tint: string;
  focus: string; // which part of the picture shows in the circle
  icon: ReactNode;
}

const HABITAT = { x: 740, y: 500 } as const;

const STOPS: readonly Stop[] = [
  { href: "/problem", scene: "problem", name: "Research", about: "The problem, the requirements we design to, and what already exists.", x: 176, y: 205, size: 164, tint: "#8fb6ff", focus: "50% 18%", icon: (<><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5" /></>) },
  { href: "/ai", scene: "ai", name: "AI & Sound", about: "An agent that learns its crew, a walkthrough of how it runs the house, and sound in every room.", x: 470, y: 299, size: 140, tint: "#62e3b3", focus: "70% 45%", icon: <path d="M3 12h2M7 7v10M11 4v16M15 8v8M19 10v4" /> },
  { href: "/electronics", scene: "electronics", name: "Electronics", about: "How the parts connect on the breadboard and where each one sits in the model.", x: 1010, y: 283, size: 140, tint: "#ff8fe0", focus: "40% 60%", icon: (<><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" /></>) },
  { href: "/timeline", scene: "timeline", name: "Timeline", about: "What is done, what is in progress and what comes next.", x: 1290, y: 176, size: 164, tint: "#ffb86b", focus: "56% 58%", icon: (<><path d="M4 18c4-8 6 2 9-5s4-6 7-7" /><circle cx="4" cy="18" r="1.6" /><circle cx="20" cy="6" r="1.6" /></>) },
  { href: "/team", scene: "team", name: "Team", about: "Two students, their instructor, and how to reach us.", x: 1206, y: 454, size: 118, tint: "#c79bff", focus: "52% 70%", icon: (<><circle cx="8" cy="9" r="3" /><circle cx="16.5" cy="10" r="2.4" /><path d="M2.5 19c.6-3.4 2.7-5 5.5-5s4.9 1.6 5.5 5M14.5 14.2c2.9-.4 5.4.9 6.5 4.3" /></>) },
];

/** Small stops on the Moon beside the habitat. Each opens the Habitat page straight on that floor or room. */
const FLOOR_STOPS: readonly { floor: FloorId; name: string; x: number; y: number; gapAt: number; icon: ReactNode }[] = [
  { floor: 1, name: "Floor 1", x: 470, y: 596, gapAt: 90, icon: <path d="M3 20h18M6 20V9l6-4 6 4v11M10 20v-6h4v6" /> },
  { floor: 2, name: "Floor 2", x: 470, y: 706, gapAt: -90, icon: <path d="M3 20h18M5 20V8l7-4 7 4v12M5 13h14M10 20v-4h4v4" /> },
];
const GREENHOUSE_STOP = { name: "Greenhouse", x: 1010, y: 596, icon: <path d="M12 21V10M12 10c0-4 3-6 7-6 0 4-3 6-7 6zM12 13c0-3-2-5-6-5 0 3 2 5 6 5z" /> } as const;
/** How far the room buttons sit from the middle of a floor button, in map pixels. */
const RING_RADIUS = 128;
/** The part of the ring left empty, in degrees, centered on gapAt (90 = straight down, -90 = straight up). */
const RING_GAP_DEG = 76;
/** How long the ring stays after the pointer leaves, so the pointer can cross from the button to a room. */
const RING_CLOSE_MS = 320;

const pct = (value: number, of: number) => `${((value / of) * 100).toFixed(2)}%`;
/** Map pixels to container width units, so sizes follow the map as it scales. */
const cqw = (pixels: number) => `${((pixels / MAP.width) * 100).toFixed(3)}cqw`;

/**
 * A floor button with its rooms in a ring around it.
 * - Mouse: the ring opens on hover and closes a moment after the pointer leaves, so the pointer can cross the
 *   gap between the button and a room.
 * - Keyboard: the ring opens when the button or a room has focus.
 * - Touch: there is no hover, so the first tap opens the ring and the second follows the link.
 * The ring leaves a gap on the side facing the other floor button, so the two never cover each other
 * (the stylesheet cuts the same wedge out of the ring's hover area: classes gap-down and gap-up).
 */
function FloorStop({ floor, name, x, y, gapAt, icon }: (typeof FLOOR_STOPS)[number]) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const lastPointer = useRef<string | null>(null);
  const rooms = mapRooms(floor);

  const show = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hideSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), RING_CLOSE_MS);
  };
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  return (
    <div
      className={`dm-side ${gapAt > 0 ? "gap-down" : "gap-up"}${open ? " is-open" : ""}`}
      style={{ left: pct(x, MAP.width), top: pct(y, MAP.height) }}
      onPointerDown={(event) => (lastPointer.current = event.pointerType)}
      onKeyDown={() => (lastPointer.current = null)}
      onPointerEnter={(event) => event.pointerType === "mouse" && show()}
      onPointerLeave={(event) => event.pointerType === "mouse" && hideSoon()}
      onFocus={() => lastPointer.current !== "touch" && show()}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && hideSoon()}
    >
      <Link
        className="dm-side-main"
        href={floorHref(floor)}
        data-switch="warp"
        data-hold={open ? undefined : ""} // while the ring is closed, the page switch leaves this click to the handler below
        aria-expanded={open}
        aria-label={`${name}: open it in the habitat model, or pick a room`}
        onClick={(event) => {
          if (open) return;
          event.preventDefault(); // first tap on a touch screen: show the rooms
          show();
        }}
      >
        <span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {icon}
          </svg>
        </span>
        <b>{name}</b>
      </Link>
      <ul className="dm-ring" aria-label={`${name} rooms`}>
        {rooms.map((room, index) => {
          const angle = ((gapAt + RING_GAP_DEG / 2 + (index / (rooms.length - 1)) * (360 - RING_GAP_DEG)) * Math.PI) / 180;
          return (
            <li key={room.id} style={{ "--x": cqw(Math.cos(angle) * RING_RADIUS), "--y": cqw(Math.sin(angle) * RING_RADIUS), "--i": index } as CSSProperties}>
              <Link href={roomHref(room.id)} data-switch="warp" title={room.name} tabIndex={open ? 0 : -1}>
                {shortRoomName(room)}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Faint chart texture behind everything: a drafting grid, guide rings and rays, a tick scale, paper grain, and the sun's glow. */
const GRID_X = Array.from({ length: 21 }, (_, i) => i * 74);
const GRID_Y = Array.from({ length: 12 }, (_, i) => 12 + i * 74);
const GUIDE_RINGS = [240, 360, 470, 620, 780] as const;
const GUIDE_RAYS = Array.from({ length: 24 }, (_, i) => (i * 15 * Math.PI) / 180);
const SCALE_TICKS = Array.from({ length: 68 }, (_, i) => 148 + i * 18.5);

function Backdrop() {
  return (
    <>
      <i className="dm-sunglow" aria-hidden="true" />
      <svg className="dm-grid" viewBox="0 0 1480 832" aria-hidden="true">
        {GRID_X.map((x) => (
          <line key={`x${x}`} x1={x} y1={0} x2={x} y2={832} opacity={x % 370 === 0 ? 0.2 : 0.09} />
        ))}
        {GRID_Y.map((y) => (
          <line key={`y${y}`} x1={0} y1={y} x2={1480} y2={y} opacity={(y - 12) % 370 === 0 ? 0.2 : 0.09} />
        ))}
        {GUIDE_RINGS.map((r) => (
          <circle key={r} cx={HABITAT.x} cy={HABITAT.y} r={r} opacity={0.12} strokeDasharray={r % 240 === 0 ? undefined : "1 4"} />
        ))}
        {GUIDE_RAYS.map((angle) => (
          <line key={angle} x1={HABITAT.x + Math.cos(angle) * 215} y1={HABITAT.y + Math.sin(angle) * 215} x2={HABITAT.x + Math.cos(angle) * 900} y2={HABITAT.y + Math.sin(angle) * 900} opacity={0.05} />
        ))}
        {SCALE_TICKS.map((x, index) => (
          <line key={`t${index}`} x1={x} y1={800} x2={x} y2={index % 4 === 0 ? 790 : 795} opacity={0.3} />
        ))}
      </svg>
      <svg className="dm-paper" aria-hidden="true">
        <filter id="dm-paper-grain">
          <feTurbulence type="fractalNoise" baseFrequency=".9 .35" numOctaves={3} seed={4} />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.3 -.35" />
        </filter>
        <rect width="100%" height="100%" filter="url(#dm-paper-grain)" />
      </svg>
      {/* gives the line drawing and the sun medallion a slightly rough, inked edge */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id="dm-ink" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves={2} seed={9} result="wobble" />
          <feDisplacementMap in="SourceGraphic" in2="wobble" scale={2.2} result="moved" />
          <feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves={2} seed={3} result="grain" />
          <feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 2.6 -.55" result="mask" />
          <feComposite in="moved" in2="mask" operator="in" />
        </filter>
      </svg>
    </>
  );
}

/** The title, set in the open sky between Earth and the AI & Sound stop. */
const TITLE_LINES: readonly { text: string; accent?: boolean }[] = [{ text: "A home on the Moon" }, { text: "that looks after" }, { text: "its crew.", accent: true }];

export function DestinationMap() {
  return (
    <section className="dm" aria-label="Aether: map of the site">
      <nav id="map" className="dm-map" aria-label="Destinations">
        <Backdrop />
        {/* the sun emblem, two small local SVGs made by tools/sun_crest.js: the stylesheet turns the first slowly;
            the second (the triangle in the middle) stays still */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="dm-crest" src="/assets/sun-crest.svg" alt="" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="dm-crest is-still" src="/assets/sun-crest-center.svg" alt="" aria-hidden="true" />
        <Planets />
        <div className="dm-ground">
          <Image className="dm-moon" src="/assets/moon-full.webp" alt="" width={1700} height={1700} unoptimized priority />
        </div>
        {/* the seated figure (tools/figure_build.py): the sun emblem sits over its head and its hands cup the Habitat button */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="dm-figure" src="/assets/figure.webp" alt="" aria-hidden="true" />
        {/* decorative line design, drawn twice a hair apart so it reads as a line gone over by hand;
            plain <img> because it is a small local SVG that needs no resizing */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="dm-lines" src="/assets/map-lines.svg" alt="" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="dm-lines is-second" src="/assets/map-lines.svg" alt="" aria-hidden="true" />

        {STOPS.map((stop, index) => (
          <motion.div
            key={stop.href}
            className="dm-node"
            style={{ left: pct(stop.x, MAP.width), top: pct(stop.y, MAP.height), "--s": cqw(stop.size), "--t": stop.tint } as CSSProperties}
            initial={{ opacity: 0, scale: 0.9, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ ...SPRING, delay: 0.1 + index * 0.06 }}
          >
            <Link href={stop.href} data-switch="warp">
              <span className="dm-disc">
                <Image src={`/assets/scene-${stop.scene}.jpg`} alt="" fill unoptimized sizes="180px" style={{ objectPosition: stop.focus }} />
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {stop.icon}
                </svg>
              </span>
              <b>{stop.name}</b>
              <span className="dm-about">{stop.about}</span>
            </Link>
          </motion.div>
        ))}

        {FLOOR_STOPS.map((stop) => (
          <FloorStop key={stop.floor} {...stop} />
        ))}
        <div className="dm-side" style={{ left: pct(GREENHOUSE_STOP.x, MAP.width), top: pct(GREENHOUSE_STOP.y, MAP.height) }}>
          <Link className="dm-side-main" href={roomHref("greenhouse")} data-switch="warp" aria-label="Greenhouse: open it in the habitat model">
            <span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {GREENHOUSE_STOP.icon}
              </svg>
            </span>
            <b>{GREENHOUSE_STOP.name}</b>
          </Link>
        </div>

        <motion.div className="dm-node is-habitat" style={{ left: pct(HABITAT.x, MAP.width), top: pct(HABITAT.y, MAP.height) }} initial={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }} whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }} viewport={{ once: true, amount: 0.3 }} transition={{ ...SPRING, delay: 0.05 }}>
          <Link href="/habitat" data-switch="warp">
            <span className="dm-disc">
              <Image src="/assets/scene-electronics.jpg" alt="" fill unoptimized sizes="200px" style={{ objectPosition: "38% 62%" }} />
            </span>
            <b>The Habitat</b>
            <small>The Moon · lunar south pole</small>
          </Link>
        </motion.div>
        <div className="dm-say is-title">
          <span className="dm-say-kicker">NASA HUNCH 2026–27</span>
          <h1 aria-label="A home on the Moon that looks after its crew.">
            {TITLE_LINES.map((line, index) => (
              <span key={line.text} className="hero-line" aria-hidden="true">
                <motion.span className={line.accent ? "is-accent" : undefined} initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ ...SPRING, delay: 0.15 + index * 0.09 }}>
                  {line.text}
                </motion.span>
              </span>
            ))}
          </h1>
          <p>AI that supports the crew. It never diagnoses.</p>
        </div>
        <p className="dm-say is-right" aria-label="It notices. It adjusts. The crew decides.">
          <span>It notices.</span>
          <span>It adjusts.</span>
          <span>The crew decides.</span>
        </p>
        <p className="dm-credit micro">Moon image: NASA LRO · Planet maps: Solar System Scope (CC BY 4.0)</p>
      </nav>
    </section>
  );
}
