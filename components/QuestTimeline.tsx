"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import type { TimelineRow } from "@/content/timeline";
import { GlowCard, SPRING } from "./motion";
import { StatusLabel } from "./StatusLabel";

/**
 * The project timeline as a star path: a line of light that fills as you scroll,
 * with one waypoint per milestone. Finished waypoints are lit, the current one pulses,
 * and the ones ahead are hollow.
 */

function tone(status: string): "done" | "active" | "ahead" {
  if (status === "Done") return "done";
  if (status === "In progress") return "active";
  return "ahead";
}

export function QuestTimeline({ rows }: { rows: readonly TimelineRow[] }) {
  const trackRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start 75%", "end 55%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.5 });

  return (
    <ol className="quest" ref={trackRef}>
      <li className="quest-line" aria-hidden="true">
        <motion.span style={{ scaleY }} />
      </li>
      {rows.map((row, index) => {
        const side = index % 2 === 0 ? "left" : "right";
        return (
          <motion.li
            key={`${row.when}-${index}`}
            className={`quest-step quest-${side} quest-${tone(row.status)}`}
            initial={{ opacity: 0, x: side === "left" ? -28 : 28, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "0px 0px -12% 0px" }}
            transition={SPRING}
          >
            <span className="quest-node" aria-hidden="true" />
            <GlowCard className="quest-card">
              <p className="quest-when">{row.when}</p>
              <p className="quest-what">{row.what}</p>
              <StatusLabel status={row.status} />
            </GlowCard>
          </motion.li>
        );
      })}
    </ol>
  );
}
