"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { SITE } from "@/content/site";
import { SPRING } from "./motion";

/**
 * The home page: the title, flowing straight down into a map of the site. The Moon sits at the bottom with the
 * habitat on it; the other pages are destinations in an arc above. One section, one sky, no divider:
 * a single guide line runs from the title down to the habitat, and the orbit rings rise up behind the title.
 * Positions are percentages of a 1440 × 900 map, so the whole thing scales with the page.
 */

const LINES: readonly { text: string; accent?: boolean }[] = [{ text: "A home on the Moon" }, { text: "that looks after" }, { text: "its crew.", accent: true }];

interface Destination {
  href: string;
  scene: string;
  number: string;
  name: string;
  tag: string;
  about: string;
  x: number; // on the 1440-wide map
  y: number; // on the 900-tall map
  focus: string; // which part of the picture shows in the circle
  icon: ReactNode;
}

const HABITAT = { x: 720, y: 600 } as const;

const DESTINATIONS: readonly Destination[] = [
  { href: "/problem", scene: "problem", number: "02", name: "Problem & Research", tag: "Why crews struggle", about: "The problem, the requirements we design to, and what already exists.", x: 190, y: 372, focus: "50% 20%", icon: (<><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5" /></>) },
  { href: "/ai", scene: "ai", number: "04", name: "AI & Sound", tag: "The agent and the soundscape", about: "An agent that learns its crew, a walkthrough of how it runs the house, and sound in every room.", x: 432, y: 196, focus: "68% 45%", icon: <path d="M3 12h2M7 7v10M11 4v16M15 8v8M19 10v4" /> },
  { href: "/electronics", scene: "electronics", number: "05", name: "Electronics", tag: "ESP32, light loop, sensors", about: "How the parts connect on the breadboard and where each one sits in the model.", x: 720, y: 118, focus: "40% 60%", icon: (<><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" /></>) },
  { href: "/timeline", scene: "timeline", number: "06", name: "Timeline", tag: "From first sketch to version 2", about: "What is done, what is in progress and what comes next.", x: 1008, y: 196, focus: "55% 60%", icon: (<><path d="M4 18c4-8 6 2 9-5s4-6 7-7" /><circle cx="4" cy="18" r="1.6" /><circle cx="20" cy="6" r="1.6" /></>) },
  { href: "/team", scene: "team", number: "07", name: "Team", tag: "The people behind Aether", about: "Two students, their instructor, and how to reach us.", x: 1250, y: 372, focus: "52% 70%", icon: (<><circle cx="8" cy="9" r="3" /><circle cx="16.5" cy="10" r="2.4" /><path d="M2.5 19c.6-3.4 2.7-5 5.5-5s4.9 1.6 5.5 5M14.5 14.2c2.9-.4 5.4.9 6.5 4.3" /></>) },
];

const pct = (value: number, of: number) => `${((value / of) * 100).toFixed(2)}%`;

/** The dashed route from a destination down to the habitat. */
function route(item: Destination): string {
  const midX = (item.x + HABITAT.x) / 2 + (item.x - HABITAT.x) * 0.12;
  const midY = (item.y + HABITAT.y) / 2 - 70;
  return `M${HABITAT.x} ${HABITAT.y - 78} Q${midX.toFixed(0)} ${midY.toFixed(0)} ${item.x} ${item.y + 62}`;
}

export function DestinationMap() {
  const [hot, setHot] = useState<string | null>(null);

  return (
    <section className="dm" aria-label="Aether: title and map of the site">
      <div className="dm-rings" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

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
        <motion.p className="dm-cue micro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
          Pick a destination
        </motion.p>
      </div>

      <nav className="dm-map" aria-label="Destinations">
        <svg className="dm-routes" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
          {/* the guide line that ties the title to the habitat */}
          <path className="is-guide" d={`M${HABITAT.x} -700 V${HABITAT.y - 90}`} />
          {DESTINATIONS.map((item) => (
            <path key={item.href} className={hot === item.href ? "is-hot" : undefined} d={route(item)} />
          ))}
        </svg>
        <div className="dm-ground">
          <Image className="dm-moon" src="/assets/moon-top.webp" alt="" width={1700} height={850} unoptimized priority />
        </div>

        {DESTINATIONS.map((item, index) => (
          <motion.div key={item.href} className="dm-node" style={{ left: pct(item.x, 1440), top: pct(item.y, 900) }} initial={{ opacity: 0, y: 14, filter: "blur(8px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }} viewport={{ once: true, amount: 0.3 }} transition={{ ...SPRING, delay: 0.08 + index * 0.05 }}>
            <Link href={item.href} data-switch="warp" onPointerEnter={() => setHot(item.href)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(item.href)} onBlur={() => setHot(null)}>
              <span className="dm-disc">
                <Image src={`/assets/scene-${item.scene}.jpg`} alt="" fill unoptimized sizes="160px" style={{ objectPosition: item.focus }} />
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {item.icon}
                </svg>
              </span>
              <b>{item.name}</b>
              <small>
                {item.number} · {item.tag}
              </small>
              <span className="dm-about">{item.about}</span>
            </Link>
          </motion.div>
        ))}

        <motion.div className="dm-node is-habitat" style={{ left: pct(HABITAT.x, 1440), top: pct(HABITAT.y, 900) }} initial={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }} whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }} viewport={{ once: true, amount: 0.3 }} transition={{ ...SPRING, delay: 0.2 }}>
          <Link href="/habitat" data-switch="warp">
            <span className="dm-disc">
              <Image src="/assets/scene-electronics.jpg" alt="" fill unoptimized sizes="240px" style={{ objectPosition: "38% 62%" }} />
            </span>
            <b>The Habitat</b>
            <small>03 · The Moon · lunar south pole · click to land</small>
          </Link>
        </motion.div>
        <p className="dm-credit micro">Moon image: NASA LRO</p>
      </nav>
    </section>
  );
}
