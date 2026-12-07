"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { GAZETTE, STORIES } from "@/content/gazette";
import { GAZETTE_EVENT, GAZETTE_MS, cameraTransform, cellCenter, cellOrigin, sheetLayout, type SheetLayout } from "@/lib/gazette";

/**
 * The page switch. Every page is a story on one newspaper sheet; switching pages pulls the camera
 * back from the current story, pans across the sheet and pushes in on the next one.
 * Pattern: a single mediator. Links stay plain links; this component catches same-site clicks,
 * plays the move, and hands the real navigation to the Next router. With reduced motion it does nothing
 * and links work as usual.
 */

interface Job {
  id: number;
  from: number;
  to: number;
  href: string;
  layout: SheetLayout;
  viewWidth: number;
  viewHeight: number;
}

/** Give up and show the page if the router has not arrived by then. */
const SAFETY_MS = 3200;
const FADE_MS = 180;
const CELLS = 9; // seven stories and two small notices
const ROUTES = new Map(STORIES.map((story, index) => [story.href, index]));

function storyIndex(pathname: string): number {
  return ROUTES.get(pathname) ?? 0;
}

export function GazetteTransition() {
  const pathname = usePathname();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [moved, setMoved] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const counter = useRef(0);

  const start = useCallback(
    (href: string) => {
      if (busy.current || !ROUTES.has(href) || href === window.location.pathname) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(href);
        return;
      }
      busy.current = true;
      counter.current += 1;
      router.prefetch(href);
      const viewWidth = window.innerWidth;
      const viewHeight = window.innerHeight;
      setMoved(false);
      setLeaving(false);
      setJob({ id: counter.current, from: storyIndex(window.location.pathname), to: storyIndex(href), href, layout: sheetLayout(viewWidth, viewHeight, CELLS), viewWidth, viewHeight });
    },
    [router],
  );

  // Catch ordinary left-clicks on same-site links before the router sees them.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a") : null;
      if (!anchor || anchor.dataset.gazette === "skip" || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname || !ROUTES.has(url.pathname)) return;
      if (busy.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      event.stopPropagation();
      start(url.pathname);
    };
    const onRequest = (event: Event) => {
      if (event instanceof CustomEvent && typeof event.detail === "string") start(event.detail);
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener(GAZETTE_EVENT, onRequest);
    // the newspaper faces are only used here, so ask for them early
    void document.fonts?.load('900 20px "Playfair Display"');
    void document.fonts?.load('700 20px "UnifrakturCook"');
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(GAZETTE_EVENT, onRequest);
    };
  }, [start]);

  // Play the camera move, and change the page underneath once the sheet covers it.
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!job || !sheet) return;
    const { layout, viewWidth, viewHeight } = job;
    const a = cellCenter(layout, job.from);
    const b = cellCenter(layout, job.to);
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - layout.panelHeight * 0.3 };
    const drift = layout.panelWidth * 0.1;
    const cam = (x: number, y: number, zoom: number, tilt: number) => cameraTransform(viewWidth, viewHeight, { x, y }, zoom, tilt);
    const animation = sheet.animate(
      [
        { transform: cam(a.x, a.y, layout.fit, 0), offset: 0 },
        { transform: cam(a.x, a.y, layout.fit, 0), offset: 0.1, easing: "cubic-bezier(.6,0,.3,1)" },
        { transform: cam(a.x + drift, a.y - drift, layout.far * 1.25, -3), offset: 0.4, easing: "cubic-bezier(.4,0,.6,1)" },
        { transform: cam(mid.x, mid.y, layout.far, 1.5), offset: 0.52, easing: "cubic-bezier(.4,0,.6,1)" },
        { transform: cam(b.x - drift, b.y - drift, layout.far * 1.25, 3), offset: 0.66, easing: "cubic-bezier(.7,0,.2,1)" },
        { transform: cam(b.x, b.y, layout.fit, 0), offset: 1 },
      ],
      { duration: GAZETTE_MS, fill: "forwards" },
    );
    const push = window.setTimeout(() => router.push(job.href), FADE_MS);
    const safety = window.setTimeout(() => setLeaving(true), SAFETY_MS);
    animation.onfinish = () => setMoved(true);
    return () => {
      animation.cancel();
      window.clearTimeout(push);
      window.clearTimeout(safety);
    };
  }, [job, router]);

  // Lift the sheet away once the camera has landed and the new page is really there.
  useEffect(() => {
    if (job && moved && pathname === job.href) setLeaving(true);
  }, [job, moved, pathname]);

  useEffect(() => {
    if (!leaving) return;
    const done = window.setTimeout(() => {
      setJob(null);
      busy.current = false;
    }, FADE_MS);
    return () => window.clearTimeout(done);
  }, [leaving]);

  if (!job) return null;
  const { layout } = job;
  const notice = [cellOrigin(layout, 7), cellOrigin(layout, 8)] as const;
  const size = { width: layout.panelWidth, height: layout.panelHeight };
  return (
    <div className={`gz${leaving ? " is-leaving" : ""}`} aria-hidden="true" key={job.id}>
      <div ref={sheetRef} className="gz-sheet" style={{ width: layout.width, height: layout.height, ["--u" as string]: `${layout.panelWidth / 100}px`, transform: cameraTransform(job.viewWidth, job.viewHeight, cellCenter(layout, job.from), layout.fit, 0) }}>
        <div className="gz-mast" style={{ left: layout.pad, right: layout.pad, top: layout.pad, height: layout.mastHeight }}>
          <span className="gz-ears">Vol. 2 · No. 1</span>
          <b>{GAZETTE.masthead}</b>
          <span className="gz-ears">Seven pages</span>
          <i>{GAZETTE.dateline}</i>
        </div>
        {STORIES.map((story, index) => {
          const origin = cellOrigin(layout, index);
          return (
            <article key={story.href} className={`gz-story${index % 2 === 1 ? " is-alt" : ""}`} style={{ left: origin.x, top: origin.y, ...size }}>
              <span className="gz-kicker">
                {story.kicker} <em>Page {index + 1}</em>
              </span>
              <h4>{story.headline}</h4>
              <p className="gz-deck">{story.deck}</p>
              <div className="gz-cols">
                <div className="gz-pic" style={{ backgroundImage: `url(/assets/scene-${story.scene}.jpg)` }} />
                <div className="gz-lines" />
                <div className="gz-lines" />
              </div>
            </article>
          );
        })}
        <aside className="gz-ad" style={{ left: notice[0].x, top: notice[0].y, ...size }}>
          <span>The Lunar Line</span>
          <b>One way to the Moon</b>
          <span>Tickets on the front page</span>
        </aside>
        <aside className="gz-ad is-plain" style={{ left: notice[1].x, top: notice[1].y, ...size }}>
          <span>Printed for</span>
          <b>NASA HUNCH 2026–27</b>
          <span>Frisco ISD Career and Technical Education Center</span>
        </aside>
      </div>
      <div className="gz-vignette" />
    </div>
  );
}
