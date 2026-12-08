"use client";

import { useEffect, useRef } from "react";

/**
 * The sky behind every page. On top of a real photograph-based map of the Milky Way (set in the stylesheet)
 * this draws a very dense field of stars in real star colors, a steady stream of shooting stars with the odd
 * bright fireball, and one far spiral galaxy. Everything slides at its own depth as you scroll.
 * About 30 frames a second, paused when the tab is hidden, and still for reduced motion.
 */

interface Star {
  x: number; // 0..1 of the width
  y: number; // 0..1 of a tall sky that wraps
  size: number;
  depth: number; // how much it moves with scroll
  speed: number;
  phase: number;
  color: string; // "r,g,b"
  bright: boolean;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  fade: number;
  width: number;
  color: string;
}

/** Star colors by temperature, hottest first, with how common each is in this sky. */
const STAR_COLORS: readonly (readonly [string, number])[] = [
  ["170,196,255", 0.1],
  ["214,226,255", 0.26],
  ["255,255,255", 0.3],
  ["255,240,214", 0.2],
  ["255,214,170", 0.1],
  ["255,178,150", 0.04],
];
const FRAME_MS = 1000 / 30;
const SKY_SCREENS = 2.2; // the sky is this many screens tall before it repeats
const STAR_LIMIT = 2800;
const METEOR_LIMIT = 7;
const GALAXY = { x: 0.06, y: 0.78, depth: 0.16, radius: 58 } as const;

function pickColor(roll: number): string {
  let sum = 0;
  for (const [color, share] of STAR_COLORS) {
    sum += share;
    if (roll <= sum) return color;
  }
  return "255,255,255";
}

/** A far spiral galaxy: two arms of faint stars around a bright core, seen at a slant. */
function paintGalaxy(size: number, radius: number): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = size;
  const c = sprite.getContext("2d");
  if (!c) return sprite;
  const mid = size / 2;
  let seed = 11;
  const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  c.translate(mid, mid);
  c.rotate(-0.5);
  c.scale(1, 0.46);
  const core = c.createRadialGradient(0, 0, 0, 0, 0, radius);
  core.addColorStop(0, "rgba(255,240,220,0.85)");
  core.addColorStop(0.12, "rgba(255,214,190,0.4)");
  core.addColorStop(0.5, "rgba(170,150,255,0.1)");
  core.addColorStop(1, "rgba(150,130,255,0)");
  c.fillStyle = core;
  c.beginPath();
  c.arc(0, 0, radius, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 1500; i++) {
    const arm = i % 2;
    const along = random();
    const angle = arm * Math.PI + along * 5.4 + (random() - 0.5) * 0.7 * (0.4 + along);
    const reach = radius * (0.08 + along * 0.9) + (random() - 0.5) * radius * 0.1;
    c.fillStyle = `rgba(${along < 0.3 ? "255,230,205" : "190,200,255"},${0.12 + random() * 0.4})`;
    c.fillRect(Math.cos(angle) * reach, Math.sin(angle) * reach, 1.1, 1.1);
  }
  return sprite;
}

export function Cosmos() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const galaxy = paintGalaxy(GALAXY.radius * 2.4, GALAXY.radius);
    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    const meteors: Meteor[] = [];
    let nextMeteor = 0.4;
    let frame = 0;
    let last = 0;
    let clock = 0;

    const seedSky = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(STAR_LIMIT, Math.floor((width * height * SKY_SCREENS) / 820));
      stars = Array.from({ length: count }, () => {
        // most stars are faint; a few are bright, as in the real sky
        const magnitude = Math.random() ** 3.2;
        return {
          x: Math.random(),
          y: Math.random(),
          size: 0.35 + magnitude * 1.5,
          depth: 0.1 + Math.random() * 0.34,
          speed: 0.7 + Math.random() * 2.2,
          phase: Math.random() * Math.PI * 2,
          color: pickColor(Math.random()),
          bright: magnitude > 0.42,
        };
      });
    };

    /** Where something at sky height y (0..1) and a given depth sits on screen right now. */
    const place = (y: number, depth: number, scroll: number, margin: number): number => {
      const sky = height * SKY_SCREENS;
      return ((((y * sky - scroll * depth) % sky) + sky) % sky) - margin;
    };

    const paint = (dt: number) => {
      const calm = still.matches;
      clock += dt;
      context.clearRect(0, 0, width, height);
      const scroll = window.scrollY;

      // the far galaxy sits behind the stars
      const galaxyY = place(GALAXY.y, GALAXY.depth, scroll, galaxy.height);
      if (galaxyY < height) context.drawImage(galaxy, GALAXY.x * width - galaxy.width / 2, galaxyY);
      for (const star of stars) {
        const y = place(star.y, star.depth, scroll, 4);
        if (y > height + 4) continue;
        const x = star.x * width;
        if (!star.bright) {
          context.fillStyle = `rgba(${star.color},${(0.26 + star.size * 0.22).toFixed(2)})`;
          context.fillRect(x, y, star.size, star.size);
          continue;
        }
        const twinkle = calm ? 0.85 : 0.6 + 0.4 * Math.sin(clock * star.speed + star.phase);
        context.fillStyle = `rgba(${star.color},${(0.3 + twinkle * 0.6).toFixed(3)})`;
        context.beginPath();
        context.arc(x, y, star.size * 0.72, 0, Math.PI * 2);
        context.fill();
        if (star.size > 1.35) {
          // the brightest get a soft halo and the cross that a telescope's mirror supports leave
          context.fillStyle = `rgba(${star.color},${(twinkle * 0.1).toFixed(3)})`;
          context.beginPath();
          context.arc(x, y, star.size * 3.2, 0, Math.PI * 2);
          context.fill();
          context.strokeStyle = `rgba(${star.color},${(twinkle * 0.4).toFixed(3)})`;
          context.lineWidth = 0.6;
          const reach = star.size * 4.4 * twinkle;
          context.beginPath();
          context.moveTo(x - reach, y);
          context.lineTo(x + reach, y);
          context.moveTo(x, y - reach);
          context.lineTo(x, y + reach);
          context.stroke();
        }
      }

      if (calm) return;
      nextMeteor -= dt;
      if (nextMeteor <= 0 && meteors.length < METEOR_LIMIT) {
        const leftward = Math.random() < 0.7;
        const fireball = Math.random() < 0.12; // now and then a slower, brighter one with a long tail
        const pace = fireball ? 300 + Math.random() * 160 : 420 + Math.random() * 560;
        const slope = 0.25 + Math.random() * 0.5;
        meteors.push({
          x: width * (leftward ? 0.25 + Math.random() * 0.8 : Math.random() * 0.7),
          y: height * Math.random() * 0.55,
          vx: (leftward ? -1 : 1) * pace,
          vy: pace * slope,
          life: 1,
          fade: fireball ? 0.45 : 0.9 + Math.random() * 1.1,
          width: fireball ? 2.6 : 1 + Math.random() * 1.4,
          color: Math.random() < 0.25 ? "170,255,214" : Math.random() < 0.5 ? "214,190,255" : "255,244,214",
        });
        // mostly a steady trickle, sometimes two or three close together like a shower
        nextMeteor = Math.random() < 0.3 ? 0.08 + Math.random() * 0.2 : 0.35 + Math.random() * 1.1;
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const meteor = meteors[i];
        if (!meteor) continue;
        meteor.x += meteor.vx * dt;
        meteor.y += meteor.vy * dt;
        meteor.life -= dt * meteor.fade;
        const glow = Math.max(0, Math.sin(Math.max(0, meteor.life) * Math.PI));
        const tail = meteor.width > 2.4 ? 0.42 : 0.2;
        const tailX = meteor.x - meteor.vx * tail;
        const tailY = meteor.y - meteor.vy * tail;
        const trail = context.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
        trail.addColorStop(0, `rgba(${meteor.color},${glow.toFixed(3)})`);
        trail.addColorStop(1, `rgba(${meteor.color},0)`);
        context.strokeStyle = trail;
        context.lineWidth = meteor.width;
        context.lineCap = "round";
        context.beginPath();
        context.moveTo(meteor.x, meteor.y);
        context.lineTo(tailX, tailY);
        context.stroke();
        context.fillStyle = `rgba(255,255,255,${(glow * 0.9).toFixed(3)})`;
        context.beginPath();
        context.arc(meteor.x, meteor.y, meteor.width * 0.9, 0, Math.PI * 2);
        context.fill();
        if (meteor.life <= 0) meteors.splice(i, 1);
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (document.hidden || now - last < FRAME_MS) return;
      paint(Math.min((now - last) / 1000, 0.1));
      last = now;
    };

    seedSky();
    paint(0);
    window.addEventListener("resize", seedSky);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", seedSky);
    };
  }, []);

  return (
    <div className="cosmos" aria-hidden="true">
      <div className="cosmos-deep" />
      <div className="cosmos-light" />
      <canvas ref={canvasRef} />
      <div className="cosmos-grain" />
      <div className="cosmos-speckle" />
    </div>
  );
}
