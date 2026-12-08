"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { SITE } from "@/content/site";
import { PressLink, SPRING } from "./motion";

/** The opening frame of the site: our habitat on the Moon, the headline rising line by line, and the mission card. */

const LINES: readonly { text: string; accent?: boolean }[] = [{ text: "A home on the Moon" }, { text: "that looks after" }, { text: "its crew.", accent: true }];

const MISSION: readonly { label: string; value: string; note: string }[] = [
  { label: "Site", value: "Lunar south pole", note: "Near Shackleton Crater" },
  { label: "Crew", value: "2–4", note: "30 days to 2 months" },
  { label: "Between crews", value: "6–24 months", note: "Runs unattended" },
  { label: "Model", value: "1:20", note: "On a 2 ft × 2 ft board" },
];

// A fixed pattern, so the code strip looks the same on the server and in the browser.
const BARS = [3, 1, 2, 1, 1, 3, 2, 1, 4, 1, 1, 2, 3, 1, 2, 2, 1, 1, 3, 1, 2, 4, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 4, 1, 2, 1, 1, 3, 2];

export function HomeHero() {
  return (
    <>
      <section className="frame hero">
        <Image className="frame-image" src="/assets/scene-home.jpg" alt="The Aether habitat at night on the lunar surface, lit warm from inside, with a glowing light loop around its upper floor and a purple galaxy overhead" fill priority unoptimized />
        <div className="frame-shade" />
        <div className="frame-top">
          <span className="tick">01 / 07</span>
          <span className="micro">{SITE.program}</span>
        </div>
        <div className="frame-body">
          <h1 className="hero-title" aria-label="A home on the Moon that looks after its crew.">
            {LINES.map((line, index) => (
              <span key={line.text} className="hero-line" aria-hidden="true">
                <motion.span className={line.accent ? "is-accent" : undefined} initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ ...SPRING, delay: 0.1 + index * 0.09 }}>
                  {line.text}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.div initial={{ opacity: 0, y: 12, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ ...SPRING, delay: 0.45 }}>
            <p className="hero-sub">
              Research in <strong>isolation and confinement</strong>
            </p>
            <p className="hero-copy">Aether is a two-floor lunar habitat with an AI agent that learns how each astronaut is doing and adjusts the light, air and sound to help.</p>
            <div className="actions">
              <PressLink className="button primary" href="/habitat">
                Explore the habitat
              </PressLink>
              <PressLink className="button" href="/ai">
                Meet the agent
              </PressLink>
            </div>
          </motion.div>
        </div>
      </section>

      <motion.section className="mission" aria-label="Mission at a glance" initial={{ opacity: 0, y: 24, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ ...SPRING, delay: 0.55 }}>
        <div className="mission-head">
          <span className="micro">Mission card · {SITE.tracks}</span>
          <span className="partner-row">
            <Image src="/assets/nasa-hunch.png" alt="NASA HUNCH" width={96} height={54} style={{ height: 30, width: "auto" }} />
            <Image src="/assets/frisco-cte.png" alt="Frisco ISD Career and Technical Education Center" width={120} height={54} style={{ height: 30, width: "auto" }} />
          </span>
        </div>
        <dl className="mission-grid">
          {MISSION.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
              <span>{item.note}</span>
            </div>
          ))}
        </dl>
        <div className="mission-code" aria-hidden="true">
          {BARS.map((width, index) => (
            <i key={index} style={{ width: width * 1.5 }} />
          ))}
        </div>
      </motion.section>
    </>
  );
}
