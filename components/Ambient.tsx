"use client";

import { useEffect } from "react";

/**
 * Depth for the whole site (parallax): the Milky Way backdrop, the picture at the top of each page and the
 * home picture strip move at different speeds as you scroll, so the page has layers.
 * It writes transforms straight onto a handful of elements, only when the scroll position changed.
 * Nothing runs for visitors who ask for reduced motion.
 */

const DEEP_SPEED = -0.06; // backdrop drifts up a little
const PICTURE_SPEED = 0.16; // top pictures lag behind the page
const STRIP_SPEED = -0.05; // the picture strip runs slightly ahead

export function Ambient() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lastScroll = -1;
    let frame = 0;

    const tick = () => {
      frame = requestAnimationFrame(tick);
      const scroll = window.scrollY;
      if (document.hidden || scroll === lastScroll) return;
      lastScroll = scroll;
      for (const frameElement of document.querySelectorAll<HTMLElement>(".frame")) {
        const box = frameElement.getBoundingClientRect();
        if (box.bottom < -50 || box.top > window.innerHeight + 50) continue;
        const picture = frameElement.querySelector<HTMLElement>(".frame-image");
        if (picture) picture.style.transform = `translate3d(0, ${(Math.max(0, -box.top + 80) * PICTURE_SPEED).toFixed(1)}px, 0) scale(1.12)`;
      }
      const deep = document.querySelector<HTMLElement>(".cosmos-deep");
      if (deep) deep.style.transform = `translate3d(0, ${(scroll * DEEP_SPEED).toFixed(1)}px, 0)`;
      const strip = document.querySelector<HTMLElement>(".glimpses");
      if (strip) strip.style.translate = `0 ${(scroll * STRIP_SPEED).toFixed(1)}px`;
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return null;
}
