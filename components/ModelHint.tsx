"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { HINT_TIMING, hintDue, type HintState } from "@/lib/modelHint";

/**
 * A small "Click the model" hint over the Habitat page's 3D model.
 * It shows a few seconds after the model comes on screen, then fades. It comes back only after two minutes
 * with no click, drag, zoom or button press on the model (rules and tests in lib/modelHint.ts).
 * It never blocks the model: pointer events pass straight through it.
 */
interface ModelHintProps {
  /** the whole model area (model, its buttons and the panel beside it); any use of it counts as interacting */
  areaRef: RefObject<HTMLElement | null>;
  ready: boolean;
  /** the second line, which depends on what the visitor can click right now */
  detail: string;
}

const CHECK_EVERY_MS = 1_000;
const INTERACTIONS = ["pointerdown", "wheel", "keydown"] as const;

export function ModelHint({ areaRef, ready, detail }: ModelHintProps) {
  const [visible, setVisible] = useState(false);
  const [touch, setTouch] = useState(false);
  const state = useRef<HintState>({ ready: false, inViewSince: null, pageVisible: true, lastInteraction: null, lastShown: null });
  state.current.ready = ready;

  useEffect(() => setTouch(window.matchMedia("(hover: none)").matches), []);

  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const current = state.current;
    let hideTimer: number | undefined;

    const onInteract = () => {
      current.lastInteraction = Date.now();
      window.clearTimeout(hideTimer);
      setVisible(false);
    };
    for (const type of INTERACTIONS) area.addEventListener(type, onInteract, { passive: true });

    const observer = new IntersectionObserver(
      ([entry]) => {
        const onScreen = Boolean(entry?.isIntersecting);
        if (onScreen && current.inViewSince === null) current.inViewSince = Date.now();
        if (!onScreen) current.inViewSince = null;
      },
      { threshold: 0.5 },
    );
    observer.observe(area);

    const check = window.setInterval(() => {
      current.pageVisible = !document.hidden;
      const now = Date.now();
      if (!hintDue(now, current)) return;
      current.lastShown = now;
      setVisible(true);
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => setVisible(false), HINT_TIMING.showForMs);
    }, CHECK_EVERY_MS);

    return () => {
      for (const type of INTERACTIONS) area.removeEventListener(type, onInteract);
      observer.disconnect();
      window.clearInterval(check);
      window.clearTimeout(hideTimer);
    };
  }, [areaRef]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div className="model-hint" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4, transition: { duration: 0.35 } }} transition={{ duration: 0.45, ease: "easeOut" }}>
          <span className="model-hint-tap" aria-hidden="true">
            <i />
            <i />
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.9-2.6L4.6 15.5a1.6 1.6 0 0 1 2.5-2L9 15.4V11" />
            </svg>
          </span>
          <span className="model-hint-text">
            <strong>{touch ? "Tap the model" : "Click the model"}</strong>
            <span>{detail}</span>
          </span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
