"use client";

import { useEffect, useRef } from "react";

/**
 * The night sky behind every page: three depths of faint cream and ochre stars that slide at different
 * speeds as you scroll, an occasional shooting star, and a layer of film grain.
 * Drawn at about 30 frames a second, paused when the tab is hidden, and still for reduced motion.
 */

interface Star {
  x: number; // 0..1 of the width
  y: number; // 0..1 of a tall virtual sky
  size: number;
  depth: number; // 0.15 far .. 0.6 near: how much it moves with scroll
  speed: number;
  phase: number;
  hue: "white" | "gold" | "aether";
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

const COLORS = { white: "226,213,186", gold: "189,147,84", aether: "226,213,186" } as const;
const FRAME_MS = 1000 / 30;

export function Cosmos() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let meteor: Meteor | null = null;
    let nextMeteor = 4;
    let frame = 0;
    let last = 0;
    let clock = 0;

    const seed = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(220, Math.floor((width * height) / 7600));
      stars = Array.from({ length: count }, () => {
        const near = Math.random();
        const tint = Math.random();
        return {
          x: Math.random(),
          y: Math.random(),
          size: 0.35 + near * near * 1.1,
          depth: 0.12 + near * 0.5,
          speed: 0.6 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          hue: tint < 0.12 ? "gold" : tint < 0.26 ? "aether" : "white",
        };
      });
    };

    const paint = (dt: number) => {
      const calm = still.matches;
      clock += dt;
      context.clearRect(0, 0, width, height);
      const scroll = window.scrollY;
      for (const star of stars) {
        // Each star lives on a sky 1.6 screens tall that wraps, so scrolling never runs out of stars.
        const sky = height * 1.6;
        const y = ((((star.y * sky - scroll * star.depth) % sky) + sky) % sky) - height * 0.3;
        if (y < -4 || y > height + 4) continue;
        const twinkle = calm ? 0.8 : 0.55 + 0.45 * Math.sin(clock * star.speed + star.phase);
        const x = star.x * width;
        context.fillStyle = `rgba(${COLORS[star.hue]},${(0.14 + twinkle * 0.55).toFixed(3)})`;
        context.beginPath();
        context.arc(x, y, star.size, 0, Math.PI * 2);
        context.fill();
        if (star.size > 1.3) {
          // the brightest stars get a small four-point flare
          context.strokeStyle = `rgba(${COLORS[star.hue]},${(twinkle * 0.35).toFixed(3)})`;
          context.lineWidth = 0.6;
          const reach = star.size * 3.2 * twinkle;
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
      if (!meteor && nextMeteor <= 0) {
        meteor = { x: width * (0.2 + Math.random() * 0.7), y: height * Math.random() * 0.35, vx: -(380 + Math.random() * 260), vy: 150 + Math.random() * 120, life: 1 };
        nextMeteor = 6 + Math.random() * 9;
      }
      if (meteor) {
        meteor.x += meteor.vx * dt;
        meteor.y += meteor.vy * dt;
        meteor.life -= dt * 1.25;
        const tailX = meteor.x - meteor.vx * 0.16;
        const tailY = meteor.y - meteor.vy * 0.16;
        const trail = context.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
        trail.addColorStop(0, `rgba(226,213,186,${Math.max(0, meteor.life).toFixed(3)})`);
        trail.addColorStop(1, "rgba(226,213,186,0)");
        context.strokeStyle = trail;
        context.lineWidth = 1.6;
        context.beginPath();
        context.moveTo(meteor.x, meteor.y);
        context.lineTo(tailX, tailY);
        context.stroke();
        if (meteor.life <= 0) meteor = null;
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (document.hidden || now - last < FRAME_MS) return;
      paint(Math.min((now - last) / 1000, 0.1));
      last = now;
    };

    seed();
    paint(0);
    window.addEventListener("resize", seed);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", seed);
    };
  }, []);

  return (
    <div className="cosmos" aria-hidden="true">
      <canvas ref={canvasRef} />
      <div className="cosmos-grain" />
    </div>
  );
}
