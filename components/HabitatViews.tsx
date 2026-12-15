"use client";

import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { HabitatExplorer } from "./HabitatExplorer";
import { SPRING } from "./motion";

// the tour and its WebGL code load only when someone presses Play tour
const ImmersiveTour = dynamic(() => import("./ImmersiveTour").then((module) => module.ImmersiveTour), { ssr: false });

/**
 * The two ways to look at the habitat on the Habitat page.
 *   Play tour      — a full-screen, scroll-driven walk through the rendered rooms (ImmersiveTour, lib/tour.ts).
 *   CAD view       — the interactive CAD model with floors and rooms (HabitatExplorer).
 *   Realistic view — the revision 13 design study: 360° room views, a free 3D walk and photo concepts,
 *                    served as static files from /realistic and shown in a frame.
 * Only the chosen view is mounted, so the realistic tour (about 1.5 MB per room view) loads only when asked for.
 */

type ViewKind = "cad" | "realistic";

const VIEWS: readonly { kind: ViewKind; label: string }[] = [
  { kind: "cad", label: "View CAD model" },
  { kind: "realistic", label: "Realistic view" },
];
const REALISTIC_SRC = "/realistic/index.html";

/** Reads ?view=realistic so a link can open straight on the tour. Anything else means the CAD view. */
function viewFromSearch(search: string): ViewKind {
  return new URLSearchParams(search).get("view") === "realistic" ? "realistic" : "cad";
}

export function HabitatViews() {
  const [kind, setKind] = useState<ViewKind>("cad");
  const [touring, setTouring] = useState(false);

  useEffect(() => setKind(viewFromSearch(window.location.search)), []);

  return (
    <div className="habitat-views">
      <div className="habitat-views-bar">
        <button type="button" className="tour-cta" onClick={() => setTouring(true)}>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
          Play tour
        </button>
        <div className="segmented" role="group" aria-label="How to view the habitat">
          {VIEWS.map((view) => (
            <button key={view.kind} type="button" aria-pressed={kind === view.kind} onClick={() => setKind(view.kind)}>
              {kind === view.kind ? <motion.span layoutId="habitat-view-pill" className="segmented-pill" transition={SPRING} /> : null}
              <span>{view.label}</span>
            </button>
          ))}
        </div>
        <p className="panel-meta">
          {kind === "cad"
            ? "Play the tour to walk through the inside, or pick a floor, then a room, to see its details and where its electronics go."
            : "A realistic look at the same habitat. Drag to look around each room, or switch to the free 3D walk or the photo concepts."}
        </p>
      </div>
      {kind === "cad" ? (
        <HabitatExplorer onPlayTour={() => setTouring(true)} />
      ) : (
        <section className="realistic" aria-label="Realistic view of the habitat">
          <iframe src={REALISTIC_SRC} title="Aether realistic habitat tour" loading="lazy" allow="fullscreen" allowFullScreen />
        </section>
      )}
      <AnimatePresence>{touring ? <ImmersiveTour onClose={() => setTouring(false)} /> : null}</AnimatePresence>
    </div>
  );
}
