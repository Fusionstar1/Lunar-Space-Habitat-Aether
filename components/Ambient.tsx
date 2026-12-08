"use client";

import { useEffect } from "react";

/**
 * Depth and light for the whole site, driven from one place:
 *  - parallax: the Milky Way backdrop, the picture at the top of each page and the picture strip move at
 *    different speeds as you scroll, so the page has layers
 *  - dynamic lighting: a soft glow follows the cursor across the sky and across the top picture
 *    (on touch screens, where there is no cursor, it drifts slowly by itself)
 * It writes transforms straight onto a handful of elements, once per frame and only when something changed,
 * so the rest of the page is not restyled. Nothing runs for visitors who ask for reduced motion.
 */

const DEEP_SPEED = -0.06; // backdrop drifts up a little
const PICTURE_SPEED = 0.16; // top pictures lag behind the page
const STRIP_SPEED = -0.05; // the picture strip runs slightly ahead
const FOLLOW = 0.075; // how quickly the glow catches up with the cursor
const LIGHT_SIZE = 900;

export function Ambient() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hasCursor = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let targetX = window.innerWidth * 0.72;
    let targetY = window.innerHeight * 0.3;
    let x = targetX;
    let y = targetY;
    let lastScroll = -1;
    let frame = 0;

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (document.hidden) return;
      if (!hasCursor) {
        // no cursor: let the light wander in a slow figure of eight
        targetX = window.innerWidth * (0.5 + 0.34 * Math.sin(now / 5200));
        targetY = window.innerHeight * (0.4 + 0.26 * Math.sin(now / 3700));
      }
      const scroll = window.scrollY;
      const moved = Math.abs(targetX - x) > 0.4 || Math.abs(targetY - y) > 0.4;
      const scrolled = scroll !== lastScroll;
      if (!moved && !scrolled) return;
      x += (targetX - x) * FOLLOW;
      y += (targetY - y) * FOLLOW;

      const light = document.querySelector<HTMLElement>(".cosmos-light");
      if (light) light.style.transform = `translate3d(${(x - LIGHT_SIZE / 2).toFixed(1)}px, ${(y - LIGHT_SIZE / 2).toFixed(1)}px, 0)`;
      for (const frameElement of document.querySelectorAll<HTMLElement>(".frame")) {
        const box = frameElement.getBoundingClientRect();
        if (box.bottom < -50 || box.top > window.innerHeight + 50) continue;
        frameElement.style.setProperty("--lx", `${(x - box.left).toFixed(0)}px`);
        frameElement.style.setProperty("--ly", `${(y - box.top).toFixed(0)}px`);
        if (scrolled) {
          const picture = frameElement.querySelector<HTMLElement>(".frame-image");
          // the picture only needs to move while its frame is still on screen
          if (picture) picture.style.transform = `translate3d(0, ${(Math.max(0, -box.top + 80) * PICTURE_SPEED).toFixed(1)}px, 0) scale(1.12)`;
        }
      }
      if (scrolled) {
        const deep = document.querySelector<HTMLElement>(".cosmos-deep");
        if (deep) deep.style.transform = `translate3d(0, ${(scroll * DEEP_SPEED).toFixed(1)}px, 0)`;
        const strip = document.querySelector<HTMLElement>(".glimpses");
        if (strip) strip.style.translate = `0 ${(scroll * STRIP_SPEED).toFixed(1)}px`;
        lastScroll = scroll;
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return null;
}
