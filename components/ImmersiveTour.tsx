"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { TOUR_VIEWS } from "@/content/tourViews";
import { clamp, clampPosition, DWELL, INTRO_START, sectionStarts, tourEnd, tourFrame, viewCamera } from "@/lib/tour";
import { BlueprintPlan } from "./BlueprintPlan";

/**
 * The full-screen habitat tour (pattern: a scroll-driven timeline; rules and tests in lib/tour.ts).
 *
 * It opens on the blueprint, then the habitat on the Moon, in through the hatch and from room to room, using the
 * rendered 360-degree views. Scrolling (wheel, swipe, arrow keys) moves forward and back; left alone it moves by
 * itself. Moving the mouse looks around. One WebGL shader draws the current view and fades to the next; where the
 * sky is in sight it paints a sunset in place of the black sky. That sunset is for looks: the real lunar sky is black.
 *
 * Resource limits: at most four pictures are held at once (the one on screen, one behind, two ahead).
 * Failure: if WebGL or a picture cannot load, a plain message with a close button is shown.
 */
interface ImmersiveTourProps {
  onClose: () => void;
}

const VIEWS = TOUR_VIEWS;
const COUNT = VIEWS.length;
const SECTIONS = sectionStarts(VIEWS);
const WHEEL_PER_STOP = 620; // wheel distance, in pixels, for one stop
const SWIPE_PER_STOP = 320;
const AUTO_SECONDS_PER_STOP = 6.5;
const AUTO_RESUME_MS = 2600; // left alone this long, the tour moves by itself again
const LONG_JUMP_STOPS = 1.6;
const KEEP_BEHIND = 1;
const KEEP_AHEAD = 2;

const VERTEX = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/** Looks into a 360-degree picture the same way the Realistic view does, for two views at once, and fades between them. */
const FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D texA; uniform sampler2D texB;
  uniform vec3 camA; uniform vec3 camB; // yaw, pitch, lens
  uniform vec2 skyA; uniform vec2 skyB; // x: 1 when the sky is in sight, y: which way the sun is
  uniform float blend; uniform float aspect; uniform float dim;
  const float PI = 3.14159265;

  vec3 look(sampler2D tex, vec3 cam, vec2 sky) {
    float f = cam.z * min(1.0, aspect * 1.03);
    float u = (vUv.x - 0.5) * 2.0 * f;
    float q = (vUv.y - 0.5) * 2.0 * f / aspect;
    float ct = cos(cam.y), st = sin(cam.y);
    float forward = ct - q * st, up = st + q * ct;
    float lon = cam.x + atan(u, forward);
    float lat = atan(up, sqrt(forward * forward + u * u));
    vec3 color = texture2D(tex, vec2(lon / (2.0 * PI) + 0.5, 0.5 + lat / PI)).rgb;
    if (sky.x > 0.5) {
      // the pictures have a black sky; paint a low sun and its glow there, and warm the ground a little
      float lum = dot(color, vec3(0.299, 0.587, 0.114));
      float isSky = (1.0 - smoothstep(0.035, 0.085, lum)) * smoothstep(-0.03, 0.02, lat);
      float h = clamp(lat / 1.1, 0.0, 1.0);
      vec3 dusk = mix(vec3(1.0, 0.56, 0.26), vec3(0.78, 0.3, 0.42), smoothstep(0.0, 0.22, h));
      dusk = mix(dusk, vec3(0.2, 0.11, 0.32), smoothstep(0.16, 0.55, h));
      dusk = mix(dusk, vec3(0.03, 0.025, 0.07), smoothstep(0.45, 1.0, h));
      float away = atan(sin(lon - sky.y), cos(lon - sky.y));
      float sun = exp(-(away * away * 2.2 + lat * lat * 26.0));
      dusk += vec3(1.0, 0.78, 0.45) * sun * 0.9 + vec3(1.0, 0.95, 0.8) * exp(-(away * away + (lat - 0.03) * (lat - 0.03)) * 900.0);
      dusk *= 0.55 + 0.45 * exp(-away * away * 0.5);
      color = mix(color, dusk, isSky);
      float ground = (1.0 - isSky) * smoothstep(0.03, -0.1, lat);
      color *= mix(vec3(1.0), vec3(1.12, 0.97, 0.84) * (0.92 + 0.3 * exp(-away * away)), ground * 0.8);
    } else {
      color *= vec3(1.03, 1.0, 0.96);
    }
    return color;
  }

  void main() {
    vec3 color = look(texA, camA, skyA);
    if (blend > 0.001) color = mix(color, look(texB, camB, skyB), blend);
    vec2 d = vUv - 0.5;
    color *= 1.0 - dot(d, d) * 0.5; // soft dark corners
    gl_FragColor = vec4(color * dim, 1.0);
    #include <colorspace_fragment>
  }`;

type Status = "loading" | "ready" | "failed";

export function ImmersiveTour({ onClose }: ImmersiveTourProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const live = useRef({ position: INTRO_START, target: INTRO_START, auto: true, lastInput: 0, lookX: 0, lookY: 0 });
  const [status, setStatus] = useState<Status>("loading");
  const [index, setIndex] = useState(0);
  const [intro, setIntro] = useState(true);
  const [auto, setAuto] = useState(true);
  const [moved, setMoved] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    setMounted(true);
    setTouch(window.matchMedia("(hover: none)").matches);
  }, []);

  // Hold the page still behind the tour, and give focus to it so the keys work.
  useEffect(() => {
    if (!mounted) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    rootRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mounted]);

  useEffect(() => {
    live.current.auto = auto;
  }, [auto]);

  // Input: wheel, swipe and keys move the position; the mouse looks around.
  useEffect(() => {
    const root = rootRef.current;
    if (!mounted || !root) return;
    const state = live.current;
    const nudge = (stops: number) => {
      state.target = clampPosition(state.target + stops, COUNT);
      state.lastInput = performance.now();
      setMoved(true);
    };
    const step = (direction: 1 | -1) => {
      const base = direction > 0 ? Math.floor(state.target + 1.0001) : Math.ceil(state.target - 1.0001);
      state.target = clampPosition(Math.max(0, base), COUNT);
      state.lastInput = performance.now();
      setMoved(true);
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const pixels = event.deltaMode === 1 ? event.deltaY * 32 : event.deltaY;
      nudge(clamp(pixels / WHEEL_PER_STOP, -0.6, 0.6));
    };
    let touchY: number | null = null;
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY;
      if (touchY === null || y === undefined) return;
      event.preventDefault();
      nudge((touchY - y) / SWIPE_PER_STOP);
      touchY = y;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(event.key)) step(1);
      else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(event.key)) step(-1);
      else return;
      event.preventDefault();
    };
    const onMove = (event: PointerEvent) => {
      state.lookX = event.clientX / window.innerWidth - 0.5;
      state.lookY = event.clientY / window.innerHeight - 0.5;
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("touchstart", onTouchStart, { passive: true });
    root.addEventListener("touchmove", onTouchMove, { passive: false });
    root.addEventListener("keydown", onKey);
    root.addEventListener("pointermove", onMove);
    return () => {
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("touchstart", onTouchStart);
      root.removeEventListener("touchmove", onTouchMove);
      root.removeEventListener("keydown", onKey);
      root.removeEventListener("pointermove", onMove);
    };
  }, [mounted, onClose]);

  // Drawing.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!mounted || !canvas) return;
    let stopped = false;
    let cleanup = () => {};

    void (async () => {
      const THREE = await import("three");
      if (stopped) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
      } catch {
        setStatus("failed");
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      const blank = new THREE.DataTexture(new Uint8Array([8, 6, 14, 255]), 1, 1);
      blank.needsUpdate = true;
      const uniforms = {
        texA: { value: blank as InstanceType<typeof THREE.Texture> },
        texB: { value: blank as InstanceType<typeof THREE.Texture> },
        camA: { value: new THREE.Vector3(0, 0, 1) },
        camB: { value: new THREE.Vector3(0, 0, 1) },
        skyA: { value: new THREE.Vector2(0, 0) },
        skyB: { value: new THREE.Vector2(0, 0) },
        blend: { value: 0 },
        aspect: { value: 1 },
        dim: { value: 1 },
      };
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, depthTest: false }));
      scene.add(quad);

      // Pictures: load the ones near the visitor, let go of the rest.
      const loader = new THREE.TextureLoader();
      const pictures = new Map<number, { texture: InstanceType<typeof THREE.Texture>; ready: boolean }>();
      const want = (at: number) => {
        if (at < 0 || at >= COUNT || pictures.has(at)) return;
        const entry = { texture: blank as InstanceType<typeof THREE.Texture>, ready: false };
        pictures.set(at, entry);
        entry.texture = loader.load(
          VIEWS[at]!.image,
          () => {
            entry.ready = true;
            if (at === 0) setStatus("ready");
          },
          undefined,
          () => {
            if (at === 0) setStatus("failed");
          },
        );
        entry.texture.colorSpace = THREE.SRGBColorSpace;
        entry.texture.wrapS = THREE.RepeatWrapping;
        entry.texture.generateMipmaps = false; // mipmaps would draw a seam where the picture wraps round
        entry.texture.minFilter = THREE.LinearFilter;
      };
      const tidy = (at: number) => {
        for (let near = at - KEEP_BEHIND; near <= at + KEEP_AHEAD; near++) want(near);
        for (const [key, entry] of pictures) {
          if (key < at - KEEP_BEHIND || key > at + KEEP_AHEAD) {
            entry.texture.dispose();
            pictures.delete(key);
          }
        }
      };
      const isReady = (at: number) => pictures.get(at)?.ready === true;

      const resize = () => {
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
        uniforms.aspect.value = canvas.clientWidth / Math.max(1, canvas.clientHeight);
      };
      const observer = new ResizeObserver(resize);
      observer.observe(canvas);
      resize();

      const state = live.current;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let shown = -1;
      let cut = 0; // 1 = fully dark, easing back to 0
      let wasIntro = true;
      let look = { x: 0, y: 0 };
      let previous = performance.now();
      let frame = 0;
      tidy(0);

      const draw = (now: number) => {
        frame = requestAnimationFrame(draw);
        const real = (now - previous) / 1000;
        const dt = Math.min(real, 0.1);
        previous = now;
        if (document.hidden) return;

        // self-moving pace follows the real clock (up to half a second a frame), so a slow computer still keeps time
        if (state.auto && now - state.lastInput > AUTO_RESUME_MS && isReady(0)) state.target = clampPosition(state.target + Math.min(real, 0.5) / AUTO_SECONDS_PER_STOP, COUNT);
        // a long jump (a section mark, or many key presses) cuts straight there through a dip to black,
        // instead of marching through every room on the way
        if (Math.abs(state.target - state.position) > LONG_JUMP_STOPS) {
          state.position = state.target;
          cut = 1;
        }
        // do not walk into a room whose picture has not arrived yet
        const reach = Math.floor(Math.max(0, state.position));
        if (!isReady(reach + 1) && reach < COUNT - 1) state.target = Math.min(state.target, reach + DWELL);
        // stay dark until the picture for this stop has arrived, then fade up
        cut = isReady(reach) ? Math.max(0, cut - dt * 2.2) : 1;
        state.position = calm ? state.target : state.position + (state.target - state.position) * Math.min(1, dt * 3.2);

        const at = tourFrame(state.position, COUNT);
        if (at.index !== shown) {
          shown = at.index;
          tidy(shown);
          setIndex(shown);
        }
        if ((at.intro > 0.02) !== wasIntro) {
          wasIntro = at.intro > 0.02;
          setIntro(wasIntro);
        }
        look = { x: look.x + (state.lookX - look.x) * Math.min(1, dt * 3), y: look.y + (state.lookY - look.y) * Math.min(1, dt * 3) };
        const viewA = VIEWS[at.index]!;
        const viewB = VIEWS[at.next]!;
        const a = viewCamera(viewA, at.dwell, at.blend);
        const b = viewCamera(viewB, 0, 0, 1 - at.blend);
        uniforms.texA.value = pictures.get(at.index)?.texture ?? blank;
        uniforms.texB.value = pictures.get(at.next)?.texture ?? blank;
        uniforms.camA.value.set(a.yaw + look.x * 0.55, a.pitch - look.y * 0.3, a.lens);
        uniforms.camB.value.set(b.yaw + look.x * 0.55, b.pitch - look.y * 0.3, b.lens);
        uniforms.skyA.value.set(viewA.outdoor ? 1 : 0, viewA.yaw + 0.45);
        uniforms.skyB.value.set(viewB.outdoor ? 1 : 0, viewB.yaw + 0.45);
        uniforms.blend.value = at.blend;
        uniforms.dim.value = (1 - at.intro * 0.86) * (1 - cut * cut);
        renderer.render(scene, camera);
        if (railRef.current) railRef.current.style.setProperty("--tour-progress", String(clamp(state.position / tourEnd(COUNT), 0, 1)));
      };
      frame = requestAnimationFrame(draw);

      cleanup = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        for (const entry of pictures.values()) entry.texture.dispose();
        blank.dispose();
        quad.geometry.dispose();
        quad.material.dispose();
        renderer.dispose();
      };
    })();

    return () => {
      stopped = true;
      cleanup();
    };
  }, [mounted]);

  if (!mounted) return null;
  const view = VIEWS[index]!;
  const jump = (to: number) => {
    live.current.target = clampPosition(to, COUNT);
    live.current.lastInput = performance.now();
    setMoved(true);
  };

  return createPortal(
    <motion.div ref={rootRef} className="it" role="dialog" aria-modal="true" aria-label="Habitat tour" tabIndex={-1} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
      <canvas ref={canvasRef} className="it-canvas" aria-hidden="true" />
      {status === "failed" ? <p className="it-msg">The tour could not start in this browser. The Realistic view on the Habitat page shows the same rooms.</p> : null}
      {status === "loading" ? <p className="it-msg">Opening the habitat…</p> : null}

      <AnimatePresence>
        {intro && status !== "failed" ? (
          <motion.div className="it-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.25, filter: "blur(8px)" }} transition={{ duration: 0.9, ease: "easeInOut" }}>
            <span className="it-kicker">Aether · NASA HUNCH 2026–27</span>
            <strong className="it-intro-title">The habitat, from blueprint to home</strong>
            <div className="it-plans">
              <BlueprintPlan floor={1} />
              <BlueprintPlan floor={2} />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="it-top">
        <span className="it-brand">Aether · habitat tour</span>
        <div className="it-buttons">
          <button type="button" aria-pressed={auto} onClick={() => setAuto((value) => !value)}>
            {auto ? "Auto on" : "Auto off"}
          </button>
          <button type="button" onClick={onClose}>
            Close ✕
          </button>
        </div>
      </div>

      {!intro ? (
        <div className="it-caption" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={view.id} initial={{ opacity: 0, y: 14, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.2 } }} transition={{ duration: 0.6, ease: "easeOut" }}>
              <span className="it-kicker">{view.section}</span>
              <strong className="it-title">{view.name}</strong>
              {view.text ? <p>{view.text}</p> : null}
            </motion.div>
          </AnimatePresence>
        </div>
      ) : null}

      <nav ref={railRef} className="it-rail" aria-label="Tour sections">
        <i />
        {SECTIONS.map((start) => (
          <button key={start.section} type="button" style={{ top: `${(start.index / tourEnd(COUNT)) * 100}%` }} aria-current={view.section === start.section && !intro ? "true" : undefined} onClick={() => jump(start.index)}>
            {start.section}
          </button>
        ))}
      </nav>

      <AnimatePresence>
        {!moved && status === "ready" ? (
          <motion.p className="it-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <i aria-hidden="true" />
            {touch ? "Swipe up to walk through" : "Scroll to walk through · move the mouse to look around"}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </motion.div>,
    document.body,
  );
}
