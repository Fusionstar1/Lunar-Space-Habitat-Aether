"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { GAZETTE, STORIES } from "@/content/gazette";
import { AD_RECT, FOOT_RECT, GAZETTE_EVENT, GAZETTE_MS, MAST_RECT, STORY_RECTS, cameraTransform, rectPixels, sheetLayout, storyCamera, type Camera, type Rect, type SheetLayout } from "@/lib/gazette";

/**
 * The page switch. Every page is a story on one newspaper sheet; switching pages pulls the camera
 * back from the current story, pans across the sheet and pushes in on the next one.
 * Pattern: a single mediator. Links stay plain links; this component catches same-site clicks,
 * plays the move, and hands the real navigation to the Next router. With reduced motion it does nothing
 * and links work as usual.
 */

interface Job {
  id: number;
  from: Camera;
  to: Camera;
  href: string;
  layout: SheetLayout;
  viewWidth: number;
  viewHeight: number;
}

/** Give up and show the page if the router has not arrived by then. */
const SAFETY_MS = 4500;
const FADE_MS = 260;
const ROUTES = new Map(STORIES.map((story, index) => [story.href, index]));

function storyRect(pathname: string): Rect {
  const rect = STORY_RECTS[ROUTES.get(pathname) ?? 0] ?? STORY_RECTS[0];
  if (!rect) throw new Error("The gazette has no story boxes");
  return rect;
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
      const layout = sheetLayout(viewWidth, viewHeight);
      setJob({ id: counter.current, from: storyCamera(layout, viewWidth, viewHeight, storyRect(window.location.pathname)), to: storyCamera(layout, viewWidth, viewHeight, storyRect(href)), href, layout, viewWidth, viewHeight });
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
    const a = job.from.center;
    const b = job.to.center;
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const drift = layout.unit * 5;
    // pull back far enough to see the page as a page, but never closer than either story
    const wide = Math.min(layout.far * 1.15, job.from.zoom * 0.8, job.to.zoom * 0.8);
    const cam = (x: number, y: number, zoom: number, tilt: number) => cameraTransform(viewWidth, viewHeight, { x, y }, zoom, tilt);
    const animation = sheet.animate(
      [
        // hold on the current story, ease back, glide across, ease in: slow starts and stops so nothing snaps
        { transform: cam(a.x, a.y, job.from.zoom, 0), offset: 0 },
        { transform: cam(a.x, a.y, job.from.zoom, 0), offset: 0.08, easing: "cubic-bezier(.45,0,.35,1)" },
        { transform: cam(a.x + drift, a.y - drift, wide * 1.12, -2), offset: 0.38, easing: "cubic-bezier(.4,0,.6,1)" },
        { transform: cam(mid.x, mid.y, wide, 0.8), offset: 0.52, easing: "cubic-bezier(.4,0,.6,1)" },
        { transform: cam(b.x - drift, b.y - drift, wide * 1.12, 2), offset: 0.66, easing: "cubic-bezier(.5,0,.2,1)" },
        { transform: cam(b.x, b.y, job.to.zoom, 0), offset: 1 },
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
  const box = (rect: Rect) => rectPixels(layout, rect);
  return (
    <div className={`gz${leaving ? " is-leaving" : ""}`} aria-hidden="true" key={job.id}>
      <div ref={sheetRef} className="gz-sheet" style={{ width: layout.width, height: layout.height, ["--u" as string]: `${layout.unit}px`, transform: cameraTransform(job.viewWidth, job.viewHeight, job.from.center, job.from.zoom, 0) }}>
        <div className="gz-mast" style={box(MAST_RECT)}>
          <span className="gz-ear">Vol. 2 · No. 1</span>
          <b>{GAZETTE.masthead}</b>
          <span className="gz-ear">Seven pages</span>
          <i>
            <span>{GAZETTE.motto}</span>
            <span>{GAZETTE.dateline}</span>
          </i>
        </div>
        {STORIES.map((story, index) => {
          const rect = STORY_RECTS[index];
          if (!rect) return null;
          const figure = story.picture ? (
            <figure className="gz-fig">
              <div className="gz-pic" style={{ backgroundImage: `url(/assets/scene-${story.picture.scene}.jpg)` }} />
              <figcaption>{story.picture.caption}</figcaption>
            </figure>
          ) : null;
          return (
            <article key={story.href} className={`gz-story gz-s${index} is-${story.layout}`} style={box(rect)}>
              <span className="gz-kicker">
                {story.kicker} <em>Page {index + 1}</em>
              </span>
              <h4>{story.headline}</h4>
              <p className="gz-deck">{story.deck}</p>
              <div className="gz-main">
                {story.layout === "feature" ? figure : null}
                <div className="gz-body" style={{ columnCount: story.columns }}>
                  {story.layout === "column" ? figure : null}
                  {story.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
        <aside className="gz-ad" style={box(AD_RECT)}>
          <span>{GAZETTE.ad.line}</span>
          <b>{GAZETTE.ad.offer}</b>
          <span>{GAZETTE.ad.small}</span>
        </aside>
        <p className="gz-foot" style={box(FOOT_RECT)}>
          {GAZETTE.footer}
        </p>
      </div>
      <div className="gz-vignette" />
    </div>
  );
}
