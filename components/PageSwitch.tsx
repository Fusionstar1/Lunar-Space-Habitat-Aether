"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { NAV } from "@/content/site";
import { SWITCH_MS, SWITCH_SAFETY_MS, coverAmount, switchKind, type SwitchKind } from "@/lib/transition";

/**
 * The switch between pages. Pattern: one mediator. Links stay plain links; this component catches
 * same-site clicks, covers the page, hands the navigation to the Next router, and uncovers the new page.
 *  - most pages: a star jump (stars stretch into streaks, then settle)
 *  - the habitat page: airlock doors close and open
 *  - the AI & sound page: rings of sound sweep out from the middle, over a row of level bars
 *  - the electronics page: a rainbow light bar sweeps across and the page powers on behind it
 * Every switch also names where you are going, and the page itself eases back and forward under it.
 * Visitors who ask for reduced motion get none of it; links simply open.
 */

type Phase = "cover" | "hold" | "reveal";

interface Job {
  id: number;
  href: string; // the page path, used to pick the switch and to know when the page has arrived
  to: string; // the full address to open, including any ?room= part
  kind: SwitchKind;
  label: string;
}

const ROUTES = new Map(NAV.map((item) => [item.href, item.label]));
const BARS = Array.from({ length: 28 }, (_, index) => index);
const PIXELS = Array.from({ length: 16 }, (_, index) => index);
const STAR_COUNT = 240;

interface Star {
  angle: number;
  radius: number; // 0..1 of the half-diagonal
  speed: number;
  hue: number; // 0 white, 1 violet, 2 mint
}

/** Stars flying out from the middle; they stretch as the jump builds and shorten as it ends. */
function StarJump({ phase, kind }: { phase: Phase; kind: SwitchKind }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef<{ phase: Phase; since: number }>({ phase, since: 0 });

  useEffect(() => {
    phaseRef.current = { phase, since: performance.now() };
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * scale;
    canvas.height = height * scale;
    context.scale(scale, scale);
    const reach = Math.hypot(width, height) / 2;
    let seed = 7;
    const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const stars: Star[] = Array.from({ length: STAR_COUNT }, () => ({ angle: random() * Math.PI * 2, radius: 0.04 + random() * 0.96, speed: 0.35 + random() * 0.9, hue: random() < 0.6 ? 0 : random() < 0.7 ? 1 : 2 }));
    const colors = ["255,255,255", "214,170,255", "255,143,224"];
    phaseRef.current = { phase: phaseRef.current.phase, since: performance.now() };
    let last = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // the frame clock can sit a hair behind the moment the phase changed, so never pass a negative time
      const amount = coverAmount(phaseRef.current.phase, Math.max(0, now - phaseRef.current.since), kind);
      context.clearRect(0, 0, width, height);
      // the veil that hides the old page, with a bright core at the height of the jump
      context.fillStyle = `rgba(7,4,15,${Math.min(1, amount * 1.25)})`;
      context.fillRect(0, 0, width, height);
      const core = context.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, reach * 0.9);
      core.addColorStop(0, `rgba(226,200,255,${0.55 * amount ** 3})`);
      core.addColorStop(0.35, `rgba(150,80,220,${0.3 * amount ** 2})`);
      core.addColorStop(1, "rgba(7,4,15,0)");
      context.fillStyle = core;
      context.fillRect(0, 0, width, height);
      if (amount > 0.6) {
        // two shock rings race outward as the jump peaks
        for (const lag of [0, 0.16]) {
          const grow = Math.max(0, (amount - 0.6 - lag) / 0.4);
          if (grow <= 0) continue;
          context.strokeStyle = `rgba(255,170,235,${0.55 * (1 - grow * 0.6)})`;
          context.lineWidth = 2 + grow * 5;
          context.beginPath();
          context.arc(width / 2, height / 2, grow * reach * 0.95, 0, Math.PI * 2);
          context.stroke();
        }
      }
      if (amount > 0.9) {
        context.fillStyle = `rgba(240,225,255,${(amount - 0.9) * 3.2})`;
        context.fillRect(0, 0, width, height);
      }
      const pace = 0.12 + amount * amount * 3.2;
      context.lineCap = "round";
      for (const star of stars) {
        star.radius += star.radius * star.speed * pace * dt * 2.4 + 0.02 * dt;
        if (star.radius > 1.15) star.radius = 0.03 + random() * 0.12;
        const tail = star.radius / (1 + 0.04 + amount * amount * 1.4 * star.speed);
        const cos = Math.cos(star.angle);
        const sin = Math.sin(star.angle);
        context.strokeStyle = `rgba(${colors[star.hue]},${Math.min(1, amount * 1.6) * (0.35 + star.radius * 0.65)})`;
        context.lineWidth = 0.8 + star.radius * 1.9;
        context.beginPath();
        context.moveTo(width / 2 + cos * tail * reach, height / 2 + sin * tail * reach);
        context.lineTo(width / 2 + cos * star.radius * reach, height / 2 + sin * star.radius * reach);
        context.stroke();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [kind]);

  return <canvas ref={canvasRef} className="ps-canvas" />;
}

export function PageSwitch() {
  const pathname = usePathname();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [phase, setPhase] = useState<Phase>("cover");
  const busy = useRef(false);
  const counter = useRef(0);

  const start = useCallback(
    (href: string, forced?: SwitchKind, query = "") => {
      if (busy.current || !ROUTES.has(href) || href === window.location.pathname) return;
      busy.current = true;
      counter.current += 1;
      router.prefetch(href);
      setPhase("cover");
      setJob({ id: counter.current, href, to: href + query, kind: forced ?? switchKind(href), label: ROUTES.get(href) ?? "" });
    },
    [router],
  );

  // Catch ordinary left-clicks on same-site links before the router sees them.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a") : null;
      if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;
      // a link can ask to be left alone for this click (a floor button on the home map opens its rooms on the first tap)
      if (anchor.dataset.hold !== undefined) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname || !ROUTES.has(url.pathname)) return;
      if (busy.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      event.stopPropagation();
      // a link can ask for the light-speed jump whatever its page usually gets (the home map does)
      start(url.pathname, anchor.dataset.switch === "warp" ? "warp" : undefined, url.search);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [start]);

  // cover the page, then change it underneath
  useEffect(() => {
    if (!job) return;
    const covered = window.setTimeout(() => {
      setPhase("hold");
      router.push(job.to);
    }, SWITCH_MS[job.kind].cover);
    const safety = window.setTimeout(() => setPhase("reveal"), SWITCH_SAFETY_MS);
    return () => {
      window.clearTimeout(covered);
      window.clearTimeout(safety);
    };
  }, [job, router]);

  // uncover once the new page is really there
  useEffect(() => {
    if (job && phase === "hold" && pathname === job.href) {
      const settle = window.setTimeout(() => setPhase("reveal"), 90);
      return () => window.clearTimeout(settle);
    }
    return undefined;
  }, [job, phase, pathname]);

  useEffect(() => {
    if (!job || phase !== "reveal") return;
    const done = window.setTimeout(() => {
      setJob(null);
      busy.current = false;
    }, SWITCH_MS[job.kind].reveal + 40);
    return () => window.clearTimeout(done);
  }, [job, phase]);

  // let the stylesheet ease the page itself back and forward while the switch plays
  useEffect(() => {
    const rootElement = document.documentElement;
    if (job) rootElement.dataset.switch = phase;
    else delete rootElement.dataset.switch;
    return () => {
      delete rootElement.dataset.switch;
    };
  }, [job, phase]);

  if (!job) return null;
  const times = SWITCH_MS[job.kind];
  return (
    <div className={`ps ps-${job.kind} is-${phase}`} aria-hidden="true" key={job.id} style={{ ["--cover" as string]: `${times.cover}ms`, ["--reveal" as string]: `${times.reveal}ms` }}>
      {job.kind === "warp" ? <StarJump phase={phase} kind={job.kind} /> : null}
      {job.kind === "airlock" ? (
        <>
          <div className="ps-burst" />
          <div className="ps-door is-left" />
          <div className="ps-door is-right" />
          <div className="ps-lock">
            <span className="ps-wheel" />
            <b>Airlock</b>
            <i>{phase === "cover" ? "Sealing" : phase === "hold" ? "Pressure equalized" : "Open"}</i>
          </div>
        </>
      ) : null}
      {job.kind === "pulse" ? (
        <>
          <div className="ps-veil" />
          {[0, 1, 2, 3, 4].map((ring) => (
            <span key={ring} className="ps-ring" style={{ animationDelay: `${ring * 110}ms` }} />
          ))}
          <div className="ps-bars">
            {BARS.map((bar) => (
              <i key={bar} style={{ animationDelay: `${(bar * 37) % 290}ms`, ["--peak" as string]: `${0.25 + ((bar * 53) % 75) / 100}` }} />
            ))}
          </div>
        </>
      ) : null}
      {job.kind === "boot" ? (
        <>
          <div className="ps-sweep" />
          <div className="ps-pixels">
            {PIXELS.map((pixel) => (
              <i key={pixel} style={{ animationDelay: `${pixel * 28}ms`, ["--hue" as string]: `${(pixel * 360) / PIXELS.length}` }} />
            ))}
          </div>
        </>
      ) : null}
      <div className="ps-hud">
        <span>{job.kind === "airlock" ? "Entering" : job.kind === "pulse" ? "Tuning in" : job.kind === "boot" ? "Powering on" : "Jumping to"}</span>
        <b>{job.label}</b>
      </div>
    </div>
  );
}
