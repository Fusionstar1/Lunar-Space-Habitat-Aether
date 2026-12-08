"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { SITE } from "@/content/site";
import { SPRING } from "./motion";

/**
 * The top of the home page: the title first, then, one scroll down, a map that fills the screen. On the map the
 * Moon sits at the bottom with the habitat on it, and the other pages are stops around it. Positions and sizes are pixels on a 1480 × 832 map, turned into percentages and container
 * units so the whole thing scales as one piece.
 *
 * The thin line design behind the stops is a picture (public/assets/map-lines.svg) drawn by tools/map_lines.py.
 * Links on the map always use the light-speed jump (data-switch="warp").
 * If you move a stop here, change it there too and run that script again, or lines will run through the circles.
 */

const MAP = { width: 1480, height: 832 } as const;

const LINES: readonly { text: string; accent?: boolean }[] = [{ text: "A home on the Moon" }, { text: "that looks after" }, { text: "its crew.", accent: true }];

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
  { href: "/problem", scene: "problem", name: "Problem & Research", about: "The problem, the requirements we design to, and what already exists.", x: 176, y: 205, size: 164, tint: "#8fb6ff", focus: "50% 18%", icon: (<><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5" /></>) },
  { href: "/ai", scene: "ai", name: "AI & Sound", about: "An agent that learns its crew, a walkthrough of how it runs the house, and sound in every room.", x: 470, y: 299, size: 140, tint: "#62e3b3", focus: "70% 45%", icon: <path d="M3 12h2M7 7v10M11 4v16M15 8v8M19 10v4" /> },
  { href: "/electronics", scene: "electronics", name: "Electronics", about: "How the parts connect on the breadboard and where each one sits in the model.", x: 1010, y: 283, size: 140, tint: "#ff8fe0", focus: "40% 60%", icon: (<><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" /></>) },
  { href: "/timeline", scene: "timeline", name: "Timeline", about: "What is done, what is in progress and what comes next.", x: 1290, y: 176, size: 164, tint: "#ffb86b", focus: "56% 58%", icon: (<><path d="M4 18c4-8 6 2 9-5s4-6 7-7" /><circle cx="4" cy="18" r="1.6" /><circle cx="20" cy="6" r="1.6" /></>) },
  { href: "/team", scene: "team", name: "Team", about: "Two students, their instructor, and how to reach us.", x: 1206, y: 454, size: 118, tint: "#c79bff", focus: "52% 70%", icon: (<><circle cx="8" cy="9" r="3" /><circle cx="16.5" cy="10" r="2.4" /><path d="M2.5 19c.6-3.4 2.7-5 5.5-5s4.9 1.6 5.5 5M14.5 14.2c2.9-.4 5.4.9 6.5 4.3" /></>) },
];

/** The two small stops on the Moon beside the habitat. Both open the habitat page. */
const SIDE_STOPS: readonly { name: string; x: number; icon: ReactNode }[] = [
  { name: "Floor 1", x: 470, icon: <path d="M3 20h18M6 20V9l6-4 6 4v11M10 20v-6h4v6" /> },
  { name: "Greenhouse", x: 1010, icon: <path d="M12 21V10M12 10c0-4 3-6 7-6 0 4-3 6-7 6zM12 13c0-3-2-5-6-5 0 3 2 5 6 5z" /> },
];

const pct = (value: number, of: number) => `${((value / of) * 100).toFixed(2)}%`;
/** Map pixels to container width units, so sizes follow the map as it scales. */
const cqw = (pixels: number) => `${((pixels / MAP.width) * 100).toFixed(3)}cqw`;

export function DestinationMap() {
  return (
    <section className="dm" aria-label="Aether: map of the site">
      <div className="dm-title">
        <span className="micro">{SITE.program}</span>
        <h1 className="hero-title" aria-label="A home on the Moon that looks after its crew.">
          {LINES.map((line, index) => (
            <span key={line.text} className="hero-line" aria-hidden="true">
              <motion.span className={line.accent ? "is-accent" : undefined} initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ ...SPRING, delay: 0.1 + index * 0.09 }}>
                {line.text}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p className="dm-copy" initial={{ opacity: 0, y: 12, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ ...SPRING, delay: 0.45 }}>
          Aether is a two-floor lunar habitat with an AI agent that learns how each astronaut is doing and adjusts the light, air and sound to help.
        </motion.p>
        <motion.a className="dm-cue micro" href="#map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
          Scroll to pick a destination
        </motion.a>
      </div>

      <nav id="map" className="dm-map" aria-label="Destinations">
        <div className="dm-ground">
          <Image className="dm-moon" src="/assets/moon-top.webp" alt="" width={1700} height={850} unoptimized priority />
        </div>
        {/* decorative line design; plain <img> because it is a small local SVG that needs no resizing */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="dm-lines" src="/assets/map-lines.svg" alt="" aria-hidden="true" />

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

        {SIDE_STOPS.map((stop) => (
          <div key={stop.name} className="dm-side" style={{ left: pct(stop.x, MAP.width) }}>
            <Link href="/habitat" data-switch="warp" aria-label={`${stop.name}, on the habitat page`}>
              <span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {stop.icon}
                </svg>
              </span>
              <b>{stop.name}</b>
            </Link>
          </div>
        ))}

        <motion.div className="dm-node is-habitat" style={{ left: pct(HABITAT.x, MAP.width), top: pct(HABITAT.y, MAP.height) }} initial={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }} whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }} viewport={{ once: true, amount: 0.3 }} transition={{ ...SPRING, delay: 0.05 }}>
          <Link href="/habitat" data-switch="warp">
            <span className="dm-disc">
              <Image src="/assets/scene-electronics.jpg" alt="" fill unoptimized sizes="200px" style={{ objectPosition: "38% 62%" }} />
            </span>
            <b>The Habitat</b>
            <small>The Moon · lunar south pole</small>
          </Link>
        </motion.div>
        <p className="dm-credit micro">Moon image: NASA LRO</p>
      </nav>
    </section>
  );
}
