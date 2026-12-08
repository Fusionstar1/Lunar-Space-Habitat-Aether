"use client";

import { useEffect, useRef } from "react";

/**
 * The sky behind every page. On top of a real photograph-based map of the Milky Way (set in the stylesheet)
 * this draws a dense field of stars in real star colors, frequent shooting stars, two pulsars, a black hole
 * with its accretion disk, and a far spiral galaxy. Everything slides at its own depth as you scroll.
 * The objects are drawn the way astronomers picture them, not to scale and not as they would look from the Moon.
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

interface Pulsar {
  x: number;
  y: number;
  depth: number;
  period: number; // seconds per turn
  tilt: number;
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
const PULSARS: readonly Pulsar[] = [
  { x: 0.07, y: 0.2, depth: 0.2, period: 1.6, tilt: 0.5, color: "150,210,255" },
  { x: 0.9, y: 0.66, depth: 0.3, period: 0.9, tilt: -0.3, color: "214,170,255" },
];
const HOLE = { x: 0.9, y: 0.3, depth: 0.26, radius: 24 } as const;
const GALAXY = { x: 0.06, y: 0.78, depth: 0.16, radius: 58 } as const;

function pickColor(roll: number): string {
  let sum = 0;
  for (const [color, share] of STAR_COLORS) {
    sum += share;
    if (roll <= sum) return color;
  }
  return "255,255,255";
}

/** A black hole as theory and the Event Horizon Telescope picture it: a dark shadow, a thin bright photon ring,
 *  and a hot disk whose far side is bent up and over the top by gravity. The side turning toward us is brighter. */
function paintBlackHole(size: number, radius: number): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = size;
  const c = sprite.getContext("2d");
  if (!c) return sprite;
  const mid = size / 2;
  const doppler = c.createLinearGradient(mid - radius * 3.4, 0, mid + radius * 3.4, 0);
  doppler.addColorStop(0, "rgba(255,246,224,0)");
  doppler.addColorStop(0.16, "rgba(255,244,214,0.95)");
  doppler.addColorStop(0.5, "rgba(255,190,110,0.85)");
  doppler.addColorStop(0.84, "rgba(214,96,40,0.5)");
  doppler.addColorStop(1, "rgba(160,60,30,0)");
  // glow around everything
  const glow = c.createRadialGradient(mid, mid, radius, mid, mid, radius * 4);
  glow.addColorStop(0, "rgba(255,170,90,0.28)");
  glow.addColorStop(1, "rgba(255,150,70,0)");
  c.fillStyle = glow;
  c.fillRect(0, 0, size, size);
  // the far side of the disk, lifted into a halo around the shadow
  c.strokeStyle = doppler;
  c.lineWidth = radius * 0.5;
  c.shadowColor = "rgba(255,180,100,0.9)";
  c.shadowBlur = radius * 0.5;
  c.beginPath();
  c.ellipse(mid, mid - radius * 0.06, radius * 1.52, radius * 1.42, 0, 0, Math.PI * 2);
  c.stroke();
  // the shadow and its photon ring
  c.shadowBlur = 0;
  c.fillStyle = "#000";
  c.beginPath();
  c.arc(mid, mid, radius * 1.22, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "rgba(255,236,200,0.95)";
  c.lineWidth = 1.2;
  c.beginPath();
  c.arc(mid, mid, radius * 1.24, 0, Math.PI * 2);
  c.stroke();
  // the near side of the disk, crossing in front
  c.shadowColor = "rgba(255,190,110,0.9)";
  c.shadowBlur = radius * 0.4;
  for (let band = 0; band < 5; band++) {
    c.strokeStyle = doppler;
    c.globalAlpha = 0.9 - band * 0.15;
    c.lineWidth = radius * (0.2 - band * 0.025);
    c.beginPath();
    c.ellipse(mid, mid + radius * 0.1, radius * (1.7 + band * 0.42), radius * (0.2 + band * 0.07), 0, 0, Math.PI * 2);
    c.stroke();
  }
  c.globalAlpha = 1;
  c.shadowBlur = 0;
  // hide the part of the near disk that passes behind the shadow's top half
  c.fillStyle = "#000";
  c.beginPath();
  c.ellipse(mid, mid - radius * 0.3, radius * 1.16, radius * 0.92, 0, Math.PI, Math.PI * 2);
  c.fill();
  return sprite;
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
    const hole = paintBlackHole(HOLE.radius * 9, HOLE.radius);
    const galaxy = paintGalaxy(GALAXY.radius * 2.4, GALAXY.radius);
    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    const meteors: Meteor[] = [];
    let nextMeteor = 0.8;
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
      const count = Math.min(1500, Math.floor((width * height * SKY_SCREENS) / 1500));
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

      // the far galaxy and the black hole sit behind the stars
      const galaxyY = place(GALAXY.y, GALAXY.depth, scroll, galaxy.height);
      if (galaxyY < height) context.drawImage(galaxy, GALAXY.x * width - galaxy.width / 2, galaxyY);
      const holeY = place(HOLE.y, HOLE.depth, scroll, hole.height);
      if (holeY < height) {
        const hx = Math.min(width - hole.width * 0.36, HOLE.x * width) - hole.width / 2;
        context.globalAlpha = 0.9;
        context.drawImage(hole, hx, holeY);
        context.globalAlpha = 1;
        if (!calm) {
          // a hot clump circling in the disk
          const turn = clock * 1.3;
          const cx = hx + hole.width / 2 + Math.cos(turn) * HOLE.radius * 2.3;
          const cy = holeY + hole.height / 2 + HOLE.radius * 0.1 + Math.sin(turn) * HOLE.radius * 0.3;
          if (Math.sin(turn) > -0.2) {
            context.fillStyle = `rgba(255,246,224,${0.5 + 0.4 * Math.cos(turn + Math.PI)})`;
            context.beginPath();
            context.arc(cx, cy, 1.8, 0, Math.PI * 2);
            context.fill();
          }
        }
      }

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

      // pulsars: a spinning neutron star sweeps two beams around like a lighthouse; it flashes when a beam crosses us
      for (const pulsar of PULSARS) {
        const y = place(pulsar.y, pulsar.depth, scroll, 80);
        if (y > height + 80) continue;
        const x = pulsar.x * width;
        const turn = calm ? 0.6 : (clock / pulsar.period) * Math.PI * 2;
        const facing = Math.abs(Math.cos(turn));
        const reach = 64 * (0.35 + 0.65 * Math.abs(Math.sin(turn)));
        for (const side of [1, -1]) {
          const angle = pulsar.tilt + (side > 0 ? 0 : Math.PI);
          const tipX = x + Math.cos(angle) * reach * Math.sin(turn);
          const tipY = y + Math.sin(angle) * reach - Math.cos(angle) * reach * 0.22 * Math.sin(turn);
          const beam = context.createLinearGradient(x, y, tipX, tipY);
          beam.addColorStop(0, `rgba(${pulsar.color},${0.5 + facing * 0.3})`);
          beam.addColorStop(1, `rgba(${pulsar.color},0)`);
          context.strokeStyle = beam;
          context.lineWidth = 1.6 + facing * 1.6;
          context.beginPath();
          context.moveTo(x, y);
          context.lineTo(tipX, tipY);
          context.stroke();
        }
        const flash = facing ** 8;
        const halo = context.createRadialGradient(x, y, 0, x, y, 10 + flash * 22);
        halo.addColorStop(0, `rgba(255,255,255,${0.75 + flash * 0.25})`);
        halo.addColorStop(0.25, `rgba(${pulsar.color},${0.35 + flash * 0.4})`);
        halo.addColorStop(1, `rgba(${pulsar.color},0)`);
        context.fillStyle = halo;
        context.beginPath();
        context.arc(x, y, 10 + flash * 22, 0, Math.PI * 2);
        context.fill();
      }

      if (calm) return;
      nextMeteor -= dt;
      if (nextMeteor <= 0 && meteors.length < 4) {
        const leftward = Math.random() < 0.7;
        const pace = 420 + Math.random() * 520;
        const slope = 0.25 + Math.random() * 0.5;
        meteors.push({
          x: width * (leftward ? 0.25 + Math.random() * 0.8 : Math.random() * 0.7),
          y: height * Math.random() * 0.55,
          vx: (leftward ? -1 : 1) * pace,
          vy: pace * slope,
          life: 1,
          fade: 0.9 + Math.random() * 1.1,
          width: 1 + Math.random() * 1.4,
          color: Math.random() < 0.25 ? "170,255,214" : Math.random() < 0.5 ? "214,190,255" : "255,244,214",
        });
        nextMeteor = 0.7 + Math.random() * 2.1;
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const meteor = meteors[i];
        if (!meteor) continue;
        meteor.x += meteor.vx * dt;
        meteor.y += meteor.vy * dt;
        meteor.life -= dt * meteor.fade;
        const glow = Math.max(0, Math.sin(Math.max(0, meteor.life) * Math.PI));
        const tailX = meteor.x - meteor.vx * 0.2;
        const tailY = meteor.y - meteor.vy * 0.2;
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
      <canvas ref={canvasRef} />
      <div className="cosmos-grain" />
    </div>
  );
}
