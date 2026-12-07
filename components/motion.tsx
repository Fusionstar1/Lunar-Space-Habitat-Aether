"use client";

import Link from "next/link";
import { MotionConfig, motion, type HTMLMotionProps, type Transition, type Variants } from "motion/react";
import type { ComponentProps, PointerEvent, ReactNode } from "react";

/**
 * The site's motion vocabulary, in one place so every page moves the same way.
 * Springs instead of timed eases, a 40 ms stagger for lists, and nothing slower than about 350 ms.
 */

/** Snappy and slightly soft: settles in roughly a third of a second with no visible wobble. */
export const SPRING: Transition = { type: "spring", stiffness: 420, damping: 34, mass: 0.9 };
/** A touch livelier, for small things that respond to a press or a hover. */
export const SPRING_SNAPPY: Transition = { type: "spring", stiffness: 620, damping: 32, mass: 0.6 };
const STAGGER_S = 0.04;

const listVariants: Variants = { hidden: {}, show: { transition: { staggerChildren: STAGGER_S } } };
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SPRING },
};

/** Wraps the app so every animation respects the visitor's reduced-motion setting. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={SPRING}>
      {children}
    </MotionConfig>
  );
}

type Tag = "div" | "ul" | "ol" | "dl" | "tbody" | "section";
const containers = { div: motion.div, ul: motion.ul, ol: motion.ol, dl: motion.dl, tbody: motion.tbody, section: motion.section } as const;
const items = { div: motion.div, li: motion.li, tr: motion.tr, p: motion.p } as const;

interface StaggerProps {
  as?: Tag;
  className?: string;
  children: ReactNode;
  /** true plays as soon as it mounts; otherwise it waits until it scrolls into view */
  immediate?: boolean;
}

/** Children that are StaggerItems cascade in one after another. */
export function Stagger({ as = "div", className, children, immediate = false }: StaggerProps) {
  const Component = containers[as] as typeof motion.div;
  return (
    <Component className={className} variants={listVariants} initial="hidden" {...(immediate ? { animate: "show" } : { whileInView: "show", viewport: { once: true, margin: "0px 0px -8% 0px" } })}>
      {children}
    </Component>
  );
}

export function StaggerItem({ as = "div", className, children }: { as?: keyof typeof items; className?: string; children: ReactNode }) {
  const Component = items[as] as typeof motion.div;
  return (
    <Component className={className} variants={itemVariants}>
      {children}
    </Component>
  );
}

/** A single block that blurs up into place when it scrolls into view. */
export function Reveal({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <motion.div className={className} variants={itemVariants} initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -8% 0px" }}>
      {children}
    </motion.div>
  );
}

const press = { whileHover: { y: -2 }, whileTap: { scale: 0.97, y: 0 }, transition: SPRING_SNAPPY } as const;

/** A button that lifts on hover and gives under a press. */
export function PressButton(props: HTMLMotionProps<"button">) {
  return <motion.button {...press} {...props} />;
}

const MotionLink = motion.create(Link);
export function PressLink(props: ComponentProps<typeof MotionLink>) {
  return <MotionLink {...press} {...props} />;
}

function trackPointer(event: PointerEvent<HTMLElement>) {
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - bounds.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - bounds.top}px`);
}

/** A card whose border lights up under the cursor and that lifts slightly on hover. */
export function GlowCard({ className = "", children, ...rest }: HTMLMotionProps<"div"> & { children: ReactNode }) {
  return (
    <motion.div className={`glow ${className}`} onPointerMove={trackPointer} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }} transition={SPRING_SNAPPY} {...rest}>
      {children}
    </motion.div>
  );
}

/** The same glow on a real button, for cards that are themselves the control. */
export function GlowButton({ className = "", children, ...rest }: HTMLMotionProps<"button"> & { children: ReactNode }) {
  return (
    <motion.button type="button" className={`glow ${className}`} onPointerMove={trackPointer} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }} transition={SPRING_SNAPPY} {...rest}>
      {children}
    </motion.button>
  );
}
