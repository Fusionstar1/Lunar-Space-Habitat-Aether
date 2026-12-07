"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LAPTOP, SECTIONS, STOPS, type FlowColor, type Spot, type Stop } from "@/content/agentRun";
import { loadHabitatModel } from "@/lib/habitatModel";
import { StatusLabel } from "./StatusLabel";

/**
 * The agent walkthrough: our concept video rebuilt as a live scene.
 * React owns which stop is showing; the three.js loop reads it from a ref
 * and eases the camera, layers, light and effects toward that stop.
 */

const MM_PER_M = 50; // 1:20 model
const PLAN_DEPTH_M = 9;
const DEFAULT_SECONDS = 8;
const MAX_RINGS = 12;
const PARTICLES_PER_FLOW = 16;
const MAX_FLOWS = 8;
const FETCH_TIMEOUT_MS = 20_000;

const FLOW_COLORS: Record<FlowColor, number> = { fresh: 0x6ea8ff, stale: 0xffb45c, oxygen: 0x6ee7a0, signal: 0xffffff };
const RING_Z = [1, 9, 150] as const;
const FLOW_Z = [14, 70, 205] as const;
const FOCUS_Z = [0, 40, 180] as const;

/** Plan meters to CAD millimeters (CAD y runs from the open front to the back wall). */
function toCad(spot: Spot, heights: readonly [number, number, number]): [number, number, number] {
  return [spot.x * MM_PER_M, (PLAN_DEPTH_M - spot.y) * MM_PER_M, heights[spot.floor]];
}

function flowsFor(stop: Stop) {
  const flows = [...(stop.flows ?? [])];
  if (stop.beam) flows.push({ color: "signal", path: [LAPTOP, stop.focus] });
  return flows.slice(0, MAX_FLOWS);
}

type LoadState = "loading" | "ready" | "failed";

export function AgentRun() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stopRef = useRef(0);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [typed, setTyped] = useState(0);

  const stop = STOPS[index] ?? STOPS[0]!;
  const seconds = stop.seconds ?? DEFAULT_SECONDS;
  const autoplay = playing && !reduceMotion && loadState === "ready";

  const go = useCallback((next: number) => setIndex(((next % STOPS.length) + STOPS.length) % STOPS.length), []);

  useEffect(() => {
    stopRef.current = index;
  }, [index]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Advance to the next stop while playing.
  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setTimeout(() => go(index + 1), seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [autoplay, index, seconds, go]);

  // Type the code out, then show its output line.
  useEffect(() => {
    if (reduceMotion) {
      setTyped(stop.code.length);
      return;
    }
    setTyped(0);
    const timer = window.setInterval(() => {
      setTyped((count) => {
        if (count >= stop.code.length) {
          window.clearInterval(timer);
          return count;
        }
        return count + 2;
      });
    }, 28);
    return () => window.clearInterval(timer);
  }, [stop, reduceMotion]);

  // The 3D scene. Built once; it follows stopRef.
  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) return;

    const abort = new AbortController();
    const timeout = window.setTimeout(() => abort.abort(), FETCH_TIMEOUT_MS);
    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const THREE = await import("three");
      if (disposed) return;
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 1);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1.4, 10, 12000);
      const sky = new THREE.HemisphereLight(0xffffff, 0x70757f, 2.2);
      const sun = new THREE.DirectionalLight(0xffffff, 1.1);
      sun.position.set(-500, 900, 700);
      scene.add(sky, sun);

      const model = await loadHabitatModel(THREE, abort.signal);
      if (disposed) {
        model.dispose();
        renderer.dispose();
        return;
      }
      scene.add(model.root);
      const owned: { dispose(): void }[] = [];
      const own = <T extends { dispose(): void }>(item: T): T => {
        owned.push(item);
        return item;
      };

      // Display board and the laptop that runs the agent.
      const board = new THREE.Mesh(own(new THREE.PlaneGeometry(609.6, 609.6)), own(new THREE.MeshStandardMaterial({ color: 0x0d1118, roughness: 1 })));
      board.position.set(300, 150.2, -6);
      const boardEdge = new THREE.LineSegments(own(new THREE.EdgesGeometry(board.geometry)), own(new THREE.LineBasicMaterial({ color: 0x2f5fa8 })));
      boardEdge.position.copy(board.position);
      const laptop = new THREE.Mesh(own(new THREE.BoxGeometry(46, 30, 4)), own(new THREE.MeshStandardMaterial({ color: 0xcfd6e2, emissive: 0x2f5fa8, emissiveIntensity: 0.6 })));
      laptop.position.set(...toCad(LAPTOP, [2, 2, 2]));
      model.root.add(board, boardEdge, laptop);

      // Pulsing rings that mark the rooms a stop is about.
      const ringGeometry = own(new THREE.RingGeometry(0.86, 1, 64));
      const rings = Array.from({ length: MAX_RINGS }, () => {
        const material = own(new THREE.MeshBasicMaterial({ color: 0x6ea8ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthTest: false, blending: THREE.AdditiveBlending }));
        const mesh = new THREE.Mesh(ringGeometry, material);
        mesh.renderOrder = 5;
        mesh.visible = false;
        model.root.add(mesh);
        return { mesh, material };
      });

      // Particles that travel along air paths and the signal beam.
      const particleCount = MAX_FLOWS * PARTICLES_PER_FLOW;
      const particlePositions = new Float32Array(particleCount * 3);
      const particleColors = new Float32Array(particleCount * 3);
      const particleGeometry = own(new THREE.BufferGeometry());
      particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
      particleGeometry.setAttribute("color", new THREE.BufferAttribute(particleColors, 3));
      const particles = new THREE.Points(particleGeometry, own(new THREE.PointsMaterial({ size: 11, vertexColors: true, transparent: true, opacity: 0.95, depthTest: false, blending: THREE.AdditiveBlending })));
      particles.renderOrder = 6;
      particles.frustumCulled = false;
      model.root.add(particles);

      // Faint guide lines under the particles so the route reads even between dots.
      const lineGeometry = own(new THREE.BufferGeometry());
      const lines = new THREE.LineSegments(lineGeometry, own(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.35, depthTest: false })));
      lines.renderOrder = 4;
      lines.frustumCulled = false;
      model.root.add(lines);

      interface Route {
        points: [number, number, number][];
        lengths: number[];
        total: number;
      }
      let routes: Route[] = [];
      let activeStop = -1;

      const buildRoutes = (current: Stop) => {
        const color = new THREE.Color();
        const segments: number[] = [];
        const segmentColors: number[] = [];
        routes = flowsFor(current).map((flow, flowIndex) => {
          let points = flow.path.map((spot) => toCad(spot, FLOW_Z));
          if (flow.color === "signal" && points.length === 2) {
            // Arc the beam so it reads as a signal, not an air path.
            const [a, b] = points as [[number, number, number], [number, number, number]];
            const steps = 14;
            points = Array.from({ length: steps + 1 }, (_, i) => {
              const t = i / steps;
              return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + Math.sin(Math.PI * t) * 170] as [number, number, number];
            });
          }
          const lengths: number[] = [];
          let total = 0;
          color.setHex(FLOW_COLORS[flow.color], THREE.SRGBColorSpace);
          for (let i = 0; i < points.length - 1; i++) {
            const a = points[i]!;
            const b = points[i + 1]!;
            const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
            lengths.push(length);
            total += length;
            segments.push(...a, ...b);
            segmentColors.push(color.r, color.g, color.b, color.r, color.g, color.b);
          }
          for (let p = 0; p < PARTICLES_PER_FLOW; p++) color.toArray(particleColors, (flowIndex * PARTICLES_PER_FLOW + p) * 3);
          return { points, lengths, total };
        });
        lineGeometry.setAttribute("position", new THREE.Float32BufferAttribute(segments, 3));
        lineGeometry.setAttribute("color", new THREE.Float32BufferAttribute(segmentColors, 3));
        particleGeometry.attributes.color!.needsUpdate = true;
        particleGeometry.setDrawRange(0, routes.length * PARTICLES_PER_FLOW);
      };

      const pointOn = (route: Route, fraction: number, out: Float32Array, offset: number) => {
        let distance = fraction * route.total;
        for (let i = 0; i < route.lengths.length; i++) {
          const length = route.lengths[i]!;
          if (distance <= length || i === route.lengths.length - 1) {
            const t = length > 0 ? Math.min(1, distance / length) : 0;
            const a = route.points[i]!;
            const b = route.points[i + 1]!;
            out[offset] = a[0] + (b[0] - a[0]) * t;
            out[offset + 1] = a[1] + (b[1] - a[1]) * t;
            out[offset + 2] = a[2] + (b[2] - a[2]) * t;
            return;
          }
          distance -= length;
        }
      };

      const resize = () => {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
      resize();

      // Only animate while the stage is on screen and the tab is visible.
      let onScreen = true;
      const visibility = new IntersectionObserver((entries) => {
        onScreen = entries[0]?.isIntersecting ?? true;
      });
      visibility.observe(box);

      let dragging = false;
      let lastX = 0;
      let yaw = -0.7;
      const onDown = (event: PointerEvent) => {
        dragging = true;
        lastX = event.clientX;
        canvas.setPointerCapture(event.pointerId);
      };
      const onMove = (event: PointerEvent) => {
        if (!dragging) return;
        yaw -= (event.clientX - lastX) * 0.008;
        lastX = event.clientX;
      };
      const onUp = () => {
        dragging = false;
      };
      canvas.addEventListener("pointerdown", onDown);
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerup", onUp);
      canvas.addEventListener("pointercancel", onUp);

      const still = window.matchMedia("(prefers-reduced-motion: reduce)");
      const target = new THREE.Vector3(0, 150, 0);
      const wanted = new THREE.Vector3();
      const moods = {
        day: { color: new THREE.Color(0xffffff), level: 2.2 },
        evening: { color: new THREE.Color(0xffc98a), level: 1.9 },
        night: { color: new THREE.Color(0x7f9dff), level: 0.95 },
      };
      const moodColor = new THREE.Color();
      let distance = 2200;
      let floor2Opacity = 1;
      let crownOpacity = 1;
      let previous = performance.now();
      let clock = 0;
      let frame = 0;

      const draw = (now: number) => {
        frame = requestAnimationFrame(draw);
        const dt = Math.min((now - previous) / 1000, 0.1);
        previous = now;
        if (!onScreen || document.hidden) return;
        const calm = still.matches;
        clock += dt;
        const current = STOPS[stopRef.current] ?? STOPS[0]!;
        if (activeStop !== stopRef.current) {
          activeStop = stopRef.current;
          buildRoutes(current);
        }
        const ease = calm ? 1 : Math.min(1, dt * 2.6);

        // Layers: lift and fade whatever sits above the floor this stop is about.
        const wantFloor2 = current.level === "floor1" ? 0 : 1;
        const wantCrown = current.level === "all" ? 1 : 0;
        floor2Opacity += (wantFloor2 - floor2Opacity) * ease;
        crownOpacity += (wantCrown - crownOpacity) * ease;
        model.setLayerOpacity("floor2", floor2Opacity);
        model.setLayerOpacity("crown", crownOpacity);
        model.floor2.position.z = (1 - floor2Opacity) * 220;
        model.crown.position.z = (1 - crownOpacity) * 260 + (1 - floor2Opacity) * 220;

        // Light mood.
        let mood = current.mood ?? "day";
        if (mood === "cycle") mood = (["day", "evening", "night"] as const)[Math.floor((clock / 2.6) % 3)] ?? "day";
        const moodTarget = moods[mood];
        moodColor.copy(sky.color).lerp(moodTarget.color, calm ? 1 : Math.min(1, dt * 2));
        sky.color.copy(moodColor);
        sky.intensity += (moodTarget.level - sky.intensity) * (calm ? 1 : Math.min(1, dt * 2));
        sun.intensity = sky.intensity * 0.5;

        // Camera: orbit slowly around the stop's focus.
        const [fx, fy, fz] = toCad(current.focus, FOCUS_Z);
        wanted.set(fx - 300, fz, -fy + 225);
        target.lerp(wanted, ease);
        distance += (current.distance - distance) * ease;
        if (!dragging && !calm) yaw += dt * 0.16;
        const elevation = 0.62;
        camera.position.set(target.x + Math.sin(yaw) * Math.cos(elevation) * distance, target.y + Math.sin(elevation) * distance, target.z + Math.cos(yaw) * Math.cos(elevation) * distance);
        camera.lookAt(target);

        // Rings.
        const spots = current.rings ?? [];
        rings.forEach((ring, i) => {
          const spot = spots[i];
          if (!spot) {
            ring.mesh.visible = false;
            return;
          }
          const phase = calm ? 0.5 : (clock * 0.55 + i * 0.27) % 1;
          const radius = (spot.r ?? 1) * MM_PER_M * (0.55 + phase * 0.6);
          ring.mesh.visible = true;
          ring.mesh.position.set(...toCad(spot, RING_Z));
          ring.mesh.scale.set(radius, radius, 1);
          ring.material.opacity = calm ? 0.8 : Math.sin(Math.PI * phase) * 0.9;
        });

        // Particles.
        routes.forEach((route, r) => {
          for (let p = 0; p < PARTICLES_PER_FLOW; p++) {
            const fraction = calm ? p / PARTICLES_PER_FLOW : (clock * 0.22 + p / PARTICLES_PER_FLOW) % 1;
            pointOn(route, fraction, particlePositions, (r * PARTICLES_PER_FLOW + p) * 3);
          }
        });
        particleGeometry.attributes.position!.needsUpdate = true;

        renderer.render(scene, camera);
      };

      cleanup = () => {
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        visibility.disconnect();
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerup", onUp);
        canvas.removeEventListener("pointercancel", onUp);
        owned.forEach((item) => item.dispose());
        model.dispose();
        renderer.dispose();
      };
      frame = requestAnimationFrame(draw);
      setLoadState("ready");
    })()
      .catch((error: unknown) => {
        if (!disposed) {
          console.error("Agent walkthrough failed", error);
          setLoadState("failed");
        }
      })
      .finally(() => window.clearTimeout(timeout));

    return () => {
      disposed = true;
      abort.abort();
      window.clearTimeout(timeout);
      cleanup?.();
    };
  }, []);

  const codeDone = typed >= stop.code.length;

  return (
    <section className="run" aria-label="Agent walkthrough">
      <div className="run-stage">
        <div ref={boxRef} className="run-canvas">
          <canvas ref={canvasRef} aria-label="The habitat model turning while the walkthrough plays. Drag to turn it yourself." />
          <p className="run-tag">Concept simulation · Planned behavior · Illustrative values</p>
          {loadState === "loading" ? <p className="viewer-msg">Loading the habitat…</p> : null}
          {loadState === "failed" ? <p className="viewer-msg">The 3D view could not start in this browser. The walkthrough text still works with the buttons below.</p> : null}
          <div className="run-code" aria-hidden="true">
            <span className="run-code-head">Agent code · Python · planned</span>
            <pre>
              {stop.code.slice(0, typed)}
              {codeDone ? null : <span className="run-caret" />}
            </pre>
            <span className={`run-out${codeDone ? " is-on" : ""}`}>→ {stop.output}</span>
          </div>
        </div>

        <div className="run-card" aria-live="polite">
          <p className="run-section">
            {stop.section} · {index + 1} of {STOPS.length}
          </p>
          <div className="run-body" key={index}>
            <h3>{stop.title}</h3>
            <p className="run-sentence">{stop.sentence}</p>
            {stop.monitors ? (
              <p>
                <span className="run-label">Monitors</span>
                {stop.monitors}
              </p>
            ) : null}
            {stop.adapts ? (
              <p>
                <span className="run-label">Adapts</span>
                {stop.adapts}
              </p>
            ) : null}
            {stop.points ? (
              <ul className="run-points">
                {stop.points.map((point) => (
                  <li key={point.label}>
                    <strong>{point.label}</strong>
                    <span>
                      {point.text} {point.status ? <StatusLabel status={point.status} /> : null}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
            {stop.note ? <p className="run-note">{stop.note}</p> : null}
            {stop.hardware ? (
              <ul className="run-chips">
                {stop.hardware.map((chip) => (
                  <li key={chip.name}>
                    {chip.name} <StatusLabel status={chip.status} />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>

      <div className="run-progress" aria-hidden="true">
        <span key={`${index}-${autoplay}`} className={autoplay ? "is-running" : ""} style={{ animationDuration: `${seconds}s` }} />
      </div>

      <div className="run-controls">
        <button type="button" className="button" onClick={() => go(index - 1)}>
          Back
        </button>
        <button type="button" className="button primary" onClick={() => setPlaying((value) => !value)} aria-pressed={playing} disabled={reduceMotion}>
          {playing && !reduceMotion ? "Pause" : "Play"}
        </button>
        <button type="button" className="button" onClick={() => go(index + 1)}>
          Next
        </button>
        <ul className="run-sections">
          {SECTIONS.map((section) => (
            <li key={section}>
              <button type="button" aria-current={section === stop.section ? "step" : undefined} onClick={() => go(STOPS.findIndex((item) => item.section === section))}>
                {section}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className="run-footnote">
        The code is planned code written to show the idea; none of it has been run. Every output, value and learned setting shown is made up for the demonstration. Some stops watch things we cannot sense yet. Each part is marked on hand, planned or concept.
      </p>
    </section>
  );
}
