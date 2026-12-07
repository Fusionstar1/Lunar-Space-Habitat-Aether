"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useState, type MouseEvent } from "react";
import { SITE, TEAM } from "@/content/site";
import { requestGazette } from "@/lib/gazette";
import { SPRING, SPRING_SNAPPY } from "./motion";

/**
 * The front page: a one-way train ticket to the Moon. "Board: the habitat" gets the ticket punched,
 * conductor style, before the newspaper switch carries the visitor to the habitat page.
 */

const FIELDS: readonly { label: string; value: string; note: string }[] = [
  { label: "Platform", value: "Lunar south pole", note: "Near Shackleton Crater" },
  { label: "Party", value: "Crew of 2–4", note: "Private quarters for each" },
  { label: "Length of stay", value: "30 days – 2 months", note: "Runs unattended between crews" },
  { label: "Concierge", value: "The Aether agent", note: "Planned; supports, never diagnoses" },
];

// A fixed pattern, so the code strip looks the same on the server and in the browser.
const BARS = [3, 1, 2, 1, 1, 3, 2, 1, 4, 1, 1, 2, 3, 1, 2, 2, 1, 1, 3, 1, 2, 4, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3];

const SPARKLE = "M30 0 Q32 27 60 30 Q32 33 30 60 Q28 33 0 30 Q28 27 30 0Z";
const TICKET_NUMBER = "N° 002026";

/** Three quick punches, right to left. Times are fractions of PUNCH_S. */
const PUNCH_S = 0.9;
const HOLE_GAP = 27;
const HOLES: readonly { at: number; chadX: number; spin: number }[] = [
  { at: 0.26, chadX: 14, spin: 220 },
  { at: 0.46, chadX: -6, spin: -180 },
  { at: 0.66, chadX: 10, spin: 260 },
];

function Sparkle() {
  return (
    <svg className="tk-sparkle" viewBox="0 0 60 60" aria-hidden="true">
      <path d={SPARKLE} />
    </svg>
  );
}

export function Ticket() {
  const reduceMotion = useReducedMotion();
  const [punching, setPunching] = useState(false);

  const board = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; // let new-tab clicks through
      event.preventDefault();
      if (punching) return;
      if (reduceMotion) {
        requestGazette("/habitat");
        return;
      }
      setPunching(true);
    },
    [punching, reduceMotion],
  );

  return (
    <>
      <p className="tk-lead">
        <Sparkle />
        {SITE.program} · Your ticket to the Moon
        <Sparkle />
      </p>

      <motion.section className="tk" aria-label="Aether at a glance" initial={{ opacity: 0, y: 26, rotate: -3, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, rotate: -1.1, filter: "blur(0px)" }} transition={{ ...SPRING, delay: 0.08 }}>
        <div className="tk-main">
          <div className="tk-rim" />
          <div className="tk-band">
            <span>The Lunar Line</span>
            <span>Passenger ticket · one way</span>
            <span>{TICKET_NUMBER}</span>
          </div>
          <h1 className="tk-route" aria-label="A one-way ticket from Earth to the Moon">
            <span aria-hidden="true">
              <small>From</small>Earth
            </span>
            <svg viewBox="0 0 150 60" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">
              <path d="M-200 30 H112" stroke="currentColor" strokeWidth="4" strokeDasharray="3 9" fill="none" />
              <path d="M118 30 l-18 -12 v24z" fill="currentColor" />
              <path d="M134 12 Q135.5 28 150 30 Q135.5 32 134 48 Q132.5 32 118 30 Q132.5 28 134 12Z" fill="#bd9354" />
            </svg>
            <span aria-hidden="true">
              <small>To</small>The Moon
            </span>
          </h1>
          <div className="tk-body">
            <div className="tk-dest">
              <small>Destination</small>
              <b>Hotel Aether</b>
              <p>A two-floor lunar habitat with an AI agent that learns how each guest is doing and adjusts the light, air and sound to help.</p>
              <motion.div className="tk-stamp" aria-hidden="true" initial={{ opacity: 0, scale: 1.7, rotate: 4 }} animate={{ opacity: 0.8, scale: 1, rotate: 14 }} transition={{ ...SPRING_SNAPPY, delay: 0.55 }}>
                <div>
                  Approved<b>V2</b>1:20 model
                </div>
              </motion.div>
            </div>
            <figure className="tk-figure">
              <div className="tk-arch">
                <Image src="/assets/scene-hero.jpg" alt="Poster-style picture of the two-floor Aether habitat on the lunar surface" fill priority unoptimized sizes="(max-width: 860px) 90vw, 300px" />
              </div>
              <figcaption>The habitat · version 2</figcaption>
            </figure>
          </div>
          <dl className="tk-fields">
            {FIELDS.map((field) => (
              <div key={field.label}>
                <dt>{field.label}</dt>
                <dd>{field.value}</dd>
                <span>{field.note}</span>
              </div>
            ))}
          </dl>
          <i className="tk-hole tk-hole-main" aria-hidden="true" />
        </div>

        <div className="tk-stub">
          <div className="tk-rim" />
          <p className="tk-line">The Lunar Line</p>
          <p className="tk-admit">
            Admit
            <br />
            one crew
          </p>
          <div className="tk-bars" aria-hidden="true">
            {BARS.map((width, index) => (
              <i key={index} style={{ width: width * 1.6 }} />
            ))}
          </div>
          <p className="tk-number">{TICKET_NUMBER}</p>
          <motion.a className="tk-btn is-fill" href="/habitat" data-gazette="skip" onClick={board} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} transition={SPRING_SNAPPY}>
            Board: the habitat
          </motion.a>
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} transition={SPRING_SNAPPY}>
            <Link className="tk-btn" href="/ai">
              Meet the agent
            </Link>
          </motion.div>
          <p className="tk-by">By {TEAM.map((member) => member.name).join(" & ")}</p>

          {/* where the conductor punches the ticket */}
          <div className="tk-punch" aria-hidden="true">
            {punching
              ? HOLES.map((hole, index) => (
                  <span key={index} className="tk-punch-spot" style={{ right: index * HOLE_GAP }}>
                    <motion.i className="tk-hole" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...SPRING_SNAPPY, delay: hole.at * PUNCH_S }} />
                    <motion.i className="tk-chad" initial={{ opacity: 0, x: 0, y: 0, rotate: 0 }} animate={{ opacity: [0, 1, 1, 0], x: hole.chadX, y: 74, rotate: hole.spin }} transition={{ duration: 0.5, delay: hole.at * PUNCH_S, ease: [0.3, 0, 0.8, 0.6] }} />
                  </span>
                ))
              : null}
            {punching ? (
              <motion.svg
                className="tk-tool"
                viewBox="0 0 150 64"
                initial={{ x: 190, opacity: 0 }}
                animate={{ x: [190, 0, 0, -HOLE_GAP, -HOLE_GAP, -2 * HOLE_GAP, -2 * HOLE_GAP, 190], opacity: [0, 1, 1, 1, 1, 1, 1, 0] }}
                transition={{ duration: PUNCH_S, times: [0, 0.2, 0.3, 0.4, 0.5, 0.6, 0.72, 1], ease: "easeInOut" }}
                onAnimationComplete={() => requestGazette("/habitat")}
              >
                {/* lower jaw and handle */}
                <path d="M4 40 h30 l22 -6 h86 a6 6 0 0 1 0 12 h-84 l-20 6 h-34z" fill="#8f897b" stroke="#26231f" strokeWidth="2.5" strokeLinejoin="round" />
                {/* upper jaw and handle: squeezes shut at each punch */}
                <motion.g style={{ transformBox: "view-box", transformOrigin: "58px 32px" }} animate={{ rotate: [-9, -9, 0, -9, 0, -9, 0, -9] }} transition={{ duration: PUNCH_S, times: [0, 0.2, 0.28, 0.38, 0.48, 0.58, 0.68, 0.8], ease: "easeIn" }}>
                  <path d="M4 26 h30 l22 6 h86 a6 6 0 0 0 0 -12 h-84 l-20 -8 h-34z" fill="#b3ac9b" stroke="#26231f" strokeWidth="2.5" strokeLinejoin="round" />
                  <rect x="12" y="24" width="10" height="9" rx="2" fill="#26231f" />
                </motion.g>
                <circle cx="58" cy="32" r="5.5" fill="#26231f" />
                <circle cx="58" cy="32" r="2" fill="#b3ac9b" />
              </motion.svg>
            ) : null}
          </div>
          <i className="tk-hole tk-hole-stub" aria-hidden="true" />
        </div>
      </motion.section>
    </>
  );
}
