"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/content/site";
import { PressLink, SPRING } from "./motion";

/** The opening frame of the site: our habitat on the Moon, the headline rising line by line, and a strip of pictures leading into the site. */

const LINES: readonly { text: string; accent?: boolean }[] = [{ text: "A home on the Moon" }, { text: "that looks after" }, { text: "its crew.", accent: true }];

/** A look around the base: four pictures that lead into the site. */
const GLIMPSES: readonly { href: string; scene: string; label: string; title: string; alt: string }[] = [
  { href: "/habitat", scene: "habitat", label: "Habitat", title: "Open it up, floor by floor", alt: "The habitat with its floors lifted apart" },
  { href: "/ai", scene: "ai", label: "AI & Sound", title: "Watch the agent run the house", alt: "The habitat from above with rings of light around it" },
  { href: "/electronics", scene: "electronics", label: "Electronics", title: "Follow the light loop", alt: "The habitat with its light loop glowing in rainbow colors" },
  { href: "/team", scene: "team", label: "Team", title: "Meet the people behind it", alt: "Two astronauts looking at the habitat" },
];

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

      <motion.nav className="glimpses" aria-label="A look around the base" initial={{ opacity: 0, y: 24, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ ...SPRING, delay: 0.55 }}>
        {GLIMPSES.map((item, index) => (
          <motion.div key={item.href} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...SPRING, delay: 0.62 + index * 0.04 }} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }}>
            <Link className="glimpse" href={item.href}>
              <Image src={`/assets/scene-${item.scene}.jpg`} alt={item.alt} fill unoptimized sizes="(max-width: 760px) 50vw, 290px" />
              <span className="glimpse-text">
                <span className="micro">{item.label}</span>
                <b>{item.title}</b>
              </span>
            </Link>
          </motion.div>
        ))}
      </motion.nav>
    </>
  );
}
