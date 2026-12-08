"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { LAPTOP, SECTIONS, STOPS, type FlowColor, type Spot, type Stop } from "@/content/agentRun";
import { ROOMS, roomAt } from "@/content/rooms";
import { createRoomMarker, createStage, FLOOR_TOP_MM, MM_PER_M, placeLabels, WALL_MM, type Stage } from "@/lib/stage";
import { PressButton, SPRING, Stagger, StaggerItem } from "./motion";
import { StatusLabel } from "./StatusLabel";

/**
 * The agent walkthrough: our concept video rebuilt as a live scene.
 * React owns which stop is showing; the stage reads it from a ref and eases
 * the camera, layers, light and effects toward that stop.
 * Clicking the model opens an exploded view with every room labeled.
 */

const DEFAULT_SECONDS = 8;
const MAX_RINGS = 12;
const PARTICLES_PER_FLOW = 16;
const MAX_FLOWS = 8;
const BEAM_STEPS = 14;
const FETCH_TIMEOUT_MS = 20_000;
const EXPLODE = { floor2Lift: 400, crownLift: 760, distance: 3300, focusZ: 360 } as const;

const FLOW_COLORS: Record<FlowColor, number> = { fresh: 0x8fc7ff, stale: 0xffb45c, oxygen: 0x6ee7a0, signal: 0xffffff };
const RING_Z = [1, 9, 150] as const;
const FLOW_Z = [14, 70, 205] as const;
const FOCUS_Z = [0, 40, 180] as const;

function flowsFor(stop: Stop) {
  const flows = [...(stop.flows ?? [])];
  if (stop.beam) flows.push({ color: "signal", path: [LAPTOP, stop.focus] });
  return flows.slice(0, MAX_FLOWS);
}

type LoadState = "loading" | "ready" | "failed";

export function AgentRun() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const labelRefs = useRef(new Map<string, HTMLButtonElement>());
  const live = useRef<{ stop: number; explore: boolean; pickedId: string | null }>({ stop: 0, explore: false, pickedId: null });
  const [explore, setExplore] = useState(false);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [typed, setTyped] = useState(0);

  const stop = STOPS[index] ?? STOPS[0]!;
  const seconds = stop.seconds ?? DEFAULT_SECONDS;
  const autoplay = playing && !reduceMotion && !explore && loadState === "ready";
  const picked = ROOMS.find((room) => room.id === pickedId) ?? null;

  const go = useCallback((next: number) => {
    setIndex(((next % STOPS.length) + STOPS.length) % STOPS.length);
    setPickedId(null); // a picked room belongs to the stop it was picked in
  }, []);

  const pickRoom = useCallback(
    (roomId: string) => {
      const room = ROOMS.find((item) => item.id === roomId);
      if (!room) return;
      const stopIndex = room.stop ? STOPS.findIndex((item) => item.title === room.stop) : -1;
      if (stopIndex >= 0) go(stopIndex);
      setPickedId(room.id);
    },
    [go],
  );

  useEffect(() => {
    live.current = { stop: index, explore, pickedId };
  }, [index, explore, pickedId]);

  // Look down into the rooms when the exploded view opens.
  useEffect(() => {
    const stage = stageRef.current;
    if (stage && explore) stage.view.pitch = Math.max(stage.view.pitch, 0.9);
  }, [explore]);

  // Spin on its own only while the walkthrough is playing.
  useEffect(() => {
    if (stageRef.current) stageRef.current.view.autoRotate = autoplay;
  }, [autoplay]);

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

  // The 3D scene. Built once; it follows the `live` ref.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const abort = new AbortController();
    const timeout = window.setTimeout(() => abort.abort(), FETCH_TIMEOUT_MS);
    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const THREE = await import("three");
      if (disposed) return;
      const stage = await createStage(THREE, canvas, abort.signal);
      if (disposed) {
        stage.dispose();
        return;
      }
      stageRef.current = stage;
      const { model, sky, sun } = stage;
      const owned: { dispose(): void }[] = [];
      const own = <T extends { dispose(): void }>(item: T): T => {
        owned.push(item);
        return item;
      };

      // Display board and the laptop that runs the agent.
      const board = new THREE.Mesh(own(new THREE.PlaneGeometry(609.6, 609.6)), own(new THREE.MeshStandardMaterial({ color: 0x130b24, roughness: 1 })));
      board.position.set(300, 150.2, -6);
      const boardEdge = new THREE.LineSegments(own(new THREE.EdgesGeometry(board.geometry)), own(new THREE.LineBasicMaterial({ color: 0x43346e })));
      boardEdge.position.copy(board.position);
      const laptop = new THREE.Mesh(own(new THREE.BoxGeometry(46, 30, 4)), own(new THREE.MeshStandardMaterial({ color: 0xcfd6e2, emissive: 0x2f5fa8, emissiveIntensity: 0.6 })));
      laptop.position.set(...stage.toCad(LAPTOP.x, LAPTOP.y, 2));
      model.root.add(board, boardEdge, laptop);

      // Pulsing rings that mark the rooms a stop is about.
      const ringGeometry = own(new THREE.RingGeometry(0.86, 1, 64));
      const rings = Array.from({ length: MAX_RINGS }, () => {
        const material = own(new THREE.MeshBasicMaterial({ color: 0x62e3b3, transparent: true, opacity: 0, side: THREE.DoubleSide, depthTest: false, blending: THREE.AdditiveBlending }));
        const mesh = new THREE.Mesh(ringGeometry, material);
        mesh.renderOrder = 5;
        mesh.visible = false;
        model.root.add(mesh);
        return { mesh, material };
      });

      // Dots that travel along air paths and the signal beam, a faint line under them, and an arrowhead where each one ends.
      const particleCount = MAX_FLOWS * PARTICLES_PER_FLOW;
      const particlePositions = new Float32Array(particleCount * 3);
      const particleColors = new Float32Array(particleCount * 3);
      const particleGeometry = own(new THREE.BufferGeometry());
      particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
      particleGeometry.setAttribute("color", new THREE.BufferAttribute(particleColors, 3));
      const particles = new THREE.Points(particleGeometry, own(new THREE.PointsMaterial({ size: 11, vertexColors: true, transparent: true, opacity: 0.95, depthTest: false, blending: THREE.AdditiveBlending })));
      particles.renderOrder = 6;
      particles.frustumCulled = false;

      const maxSegments = MAX_FLOWS * BEAM_STEPS;
      const linePositions = new Float32Array(maxSegments * 6);
      const lineColors = new Float32Array(maxSegments * 6);
      const lineGeometry = own(new THREE.BufferGeometry());
      lineGeometry.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
      lineGeometry.setAttribute("color", new THREE.BufferAttribute(lineColors, 3));
      const lines = new THREE.LineSegments(lineGeometry, own(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.4, depthTest: false })));
      lines.renderOrder = 4;
      lines.frustumCulled = false;

      const coneGeometry = own(new THREE.ConeGeometry(7, 20, 12));
      const arrows = Array.from({ length: MAX_FLOWS }, () => {
        const mesh = new THREE.Mesh(coneGeometry, own(new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false })));
        mesh.renderOrder = 7;
        mesh.visible = false;
        model.root.add(mesh);
        return mesh;
      });
      model.root.add(particles, lines);
      const pickedMarker = createRoomMarker(stage, 0x62e3b3, 3);

      const spotToCad = (spot: Spot, heights: readonly [number, number, number]): [number, number, number] =>
        stage.toCad(spot.x, spot.y, heights[spot.floor] + (spot.floor === 2 ? stage.current.floor2Lift : 0));

      type Vec = [number, number, number];
      const up = new THREE.Vector3(0, 1, 0);
      const direction = new THREE.Vector3();
      const color = new THREE.Color();
      const moods = {
        day: { color: new THREE.Color(0xffffff), level: 2.2 },
        evening: { color: new THREE.Color(0xffc98a), level: 1.9 },
        night: { color: new THREE.Color(0x7f9dff), level: 0.95 },
      };

      /** Route points for one flow, rebuilt every frame so they ride with a lifted floor. */
      const routePoints = (flow: ReturnType<typeof flowsFor>[number]): Vec[] => {
        const points = flow.path.map((spot) => spotToCad(spot, FLOW_Z));
        const [a, b] = points;
        if (flow.color !== "signal" || points.length !== 2 || !a || !b) return points;
        // Arc the beam so it reads as a signal, not an air path.
        return Array.from({ length: BEAM_STEPS + 1 }, (_, i) => {
          const t = i / BEAM_STEPS;
          return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + Math.sin(Math.PI * t) * 170] as Vec;
        });
      };

      stage.onClick = (hit) => {
        if (!live.current.explore) {
          setExplore(true);
          return;
        }
        const room = hit ? roomAt(hit.floor, hit.x, hit.y) : undefined;
        if (room) pickRoom(room.id);
      };
      stage.onHover = (hit) => {
        canvas.style.cursor = hit ? "pointer" : "grab";
      };

      stage.onFrame = (dt, clock, calm) => {
        const { stop: stopIndex, explore: exploring, pickedId: selectedId } = live.current;
        const current = STOPS[stopIndex] ?? STOPS[0]!;
        const { view } = stage;

        // Layers: exploded shows everything apart; otherwise lift and fade what sits above the stop's floor.
        if (exploring) {
          Object.assign(view, { floor2Lift: EXPLODE.floor2Lift, crownLift: EXPLODE.crownLift, floor2Opacity: 1, crownOpacity: 1 });
          view.distance = EXPLODE.distance;
          view.focus = { x: 6, y: 4.5, z: EXPLODE.focusZ };
        } else {
          Object.assign(view, {
            floor2Lift: current.level === "floor1" ? 220 : 0,
            crownLift: current.level === "all" ? 0 : current.level === "floor2" ? 260 : 480,
            floor2Opacity: current.level === "floor1" ? 0 : 1,
            crownOpacity: current.level === "all" ? 1 : 0,
          });
          view.distance = current.distance;
          view.focus = { x: current.focus.x, y: current.focus.y, z: FOCUS_Z[current.focus.floor] };
        }

        // Light mood.
        let mood = current.mood ?? "day";
        if (mood === "cycle") mood = (["day", "evening", "night"] as const)[Math.floor((clock / 2.6) % 3)] ?? "day";
        const blend = calm ? 1 : Math.min(1, dt * 2);
        sky.color.lerp(moods[mood].color, blend);
        sky.intensity += (moods[mood].level - sky.intensity) * blend;
        sun.intensity = sky.intensity * 0.5;

        // Rings.
        const spots = current.rings ?? [];
        rings.forEach((ring, i) => {
          const spot = spots[i];
          ring.mesh.visible = spot !== undefined;
          if (!spot) return;
          const phase = calm ? 0.5 : (clock * 0.55 + i * 0.27) % 1;
          const radius = (spot.r ?? 1) * MM_PER_M * (0.55 + phase * 0.6);
          ring.mesh.position.set(...spotToCad(spot, RING_Z));
          ring.mesh.scale.set(radius, radius, 1);
          ring.material.opacity = calm ? 0.8 : Math.sin(Math.PI * phase) * 0.9;
        });

        // Flows: line, moving dots and an arrowhead at the destination.
        const flows = flowsFor(current);
        let segment = 0;
        arrows.forEach((arrow) => (arrow.visible = false));
        flows.forEach((flow, f) => {
          const points = routePoints(flow);
          const lengths: number[] = [];
          let total = 0;
          color.setHex(FLOW_COLORS[flow.color], THREE.SRGBColorSpace);
          for (let i = 0; i < points.length - 1 && segment < maxSegments; i++, segment++) {
            const a = points[i]!;
            const b = points[i + 1]!;
            const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
            lengths.push(length);
            total += length;
            linePositions.set([...a, ...b], segment * 6);
            lineColors.set([color.r, color.g, color.b, color.r, color.g, color.b], segment * 6);
          }
          for (let p = 0; p < PARTICLES_PER_FLOW; p++) {
            const offset = (f * PARTICLES_PER_FLOW + p) * 3;
            color.toArray(particleColors, offset);
            let distance = (calm ? p / PARTICLES_PER_FLOW : (clock * 0.22 + p / PARTICLES_PER_FLOW) % 1) * total;
            for (let i = 0; i < lengths.length; i++) {
              const length = lengths[i]!;
              if (distance <= length || i === lengths.length - 1) {
                const t = length > 0 ? Math.min(1, distance / length) : 0;
                const a = points[i]!;
                const b = points[i + 1]!;
                particlePositions.set([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], offset);
                break;
              }
              distance -= length;
            }
          }
          const end = points[points.length - 1];
          const before = points[points.length - 2];
          const arrow = arrows[f];
          if (end && before && arrow) {
            direction.set(end[0] - before[0], end[1] - before[1], end[2] - before[2]).normalize();
            arrow.visible = true;
            arrow.position.set(end[0], end[1], end[2]);
            arrow.quaternion.setFromUnitVectors(up, direction);
            (arrow.material as import("three").MeshBasicMaterial).color.copy(color);
          }
        });
        lineGeometry.setDrawRange(0, segment * 2);
        particleGeometry.setDrawRange(0, flows.length * PARTICLES_PER_FLOW);
        for (const name of ["position", "color"] as const) {
          lineGeometry.attributes[name]!.needsUpdate = true;
          particleGeometry.attributes[name]!.needsUpdate = true;
        }

        // Exploded view: mark the picked room and label every room.
        pickedMarker.show(exploring ? (ROOMS.find((room) => room.id === selectedId) ?? null) : null);
        // The picked room first, then rooms the agent has a stop for, so those labels win when space is tight.
        const ordered = [...ROOMS].sort((a, b) => Number(b.id === selectedId) - Number(a.id === selectedId) || Number(Boolean(b.stop)) - Number(Boolean(a.stop)));
        placeLabels(
          ordered.flatMap((room) => {
            const element = labelRefs.current.get(room.id);
            if (!element) return [];
            const lift = room.floor === 2 ? stage.current.floor2Lift : 0;
            return [{ element, point: exploring ? stage.project(room.label.x, room.label.y, FLOOR_TOP_MM[room.floor] + WALL_MM + 14 + lift) : null }];
          }),
        );
      };

      cleanup = () => {
        stageRef.current = null;
        pickedMarker.dispose();
        owned.forEach((item) => item.dispose());
        stage.dispose();
      };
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
  }, [pickRoom]);

  const leaveExplore = () => {
    setExplore(false);
    setPickedId(null);
  };

  const codeDone = typed >= stop.code.length;

  return (
    <section className="run" aria-label="Agent walkthrough">
      <div className="run-stage">
        <div className="run-canvas">
          <canvas ref={canvasRef} aria-label="The habitat model turning while the walkthrough plays. Drag to turn it in any direction. Click it to open the exploded view." />
          <div className="stage-labels">
            {ROOMS.map((room) => (
              <button
                key={room.id}
                type="button"
                tabIndex={explore ? 0 : -1}
                className={`stage-label${room.id === pickedId ? " is-on" : ""}`}
                ref={(element) => {
                  if (element) labelRefs.current.set(room.id, element);
                  else labelRefs.current.delete(room.id);
                }}
                onClick={() => pickRoom(room.id)}
              >
                {room.name}
              </button>
            ))}
          </div>
          <div className="run-tools">
            <div className="segmented" role="group" aria-label="Model view">
              <button type="button" aria-pressed={explore} onClick={() => (explore ? leaveExplore() : setExplore(true))}>
                {explore ? "Close exploded view" : "Explode the model"}
              </button>
              <button type="button" aria-label="Zoom in" onClick={() => stageRef.current?.zoomBy(0.8)}>
                +
              </button>
              <button type="button" aria-label="Zoom out" onClick={() => stageRef.current?.zoomBy(1.25)}>
                −
              </button>
            </div>
          </div>
          <p className="run-tag">Concept simulation · Planned behavior · Illustrative values</p>
          {loadState === "loading" ? <p className="viewer-msg">Loading the habitat…</p> : null}
          {loadState === "failed" ? <p className="viewer-msg">The 3D view could not start in this browser. The walkthrough text still works with the buttons below.</p> : null}
          <div className={`run-code${explore ? " is-hidden" : ""}`} aria-hidden="true">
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
          {explore ? (
            <div className="run-picked">
              <span className="run-label">Exploded view</span>
              {picked ? (
                <p>
                  <strong>{picked.name}.</strong> {picked.purpose}
                  {picked.stop ? null : " The agent has no stop of its own here."}
                </p>
              ) : (
                <p>Click a room or its label. The arrows and rings show where the agent is acting in this stop.</p>
              )}
            </div>
          ) : null}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              className="run-body"
              key={index}
              initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.12 } }}
              transition={SPRING}
            >
              <h3>{stop.title}</h3>
              <p className="run-sentence">{stop.sentence}</p>
              <Stagger immediate>
                {stop.monitors ? (
                  <StaggerItem as="p">
                    <span className="run-label">Monitors</span>
                    {stop.monitors}
                  </StaggerItem>
                ) : null}
                {stop.adapts ? (
                  <StaggerItem as="p">
                    <span className="run-label">Adapts</span>
                    {stop.adapts}
                  </StaggerItem>
                ) : null}
                {stop.points ? (
                  <ul className="run-points">
                    {stop.points.map((point) => (
                      <StaggerItem as="li" key={point.label}>
                        <strong>{point.label}</strong>
                        <span>
                          {point.text} {point.status ? <StatusLabel status={point.status} /> : null}
                        </span>
                      </StaggerItem>
                    ))}
                  </ul>
                ) : null}
                {stop.note ? (
                  <StaggerItem as="p" className="run-note">
                    {stop.note}
                  </StaggerItem>
                ) : null}
                {stop.hardware ? (
                  <ul className="run-chips">
                    {stop.hardware.map((chip) => (
                      <StaggerItem as="li" key={chip.name}>
                        {chip.name} <StatusLabel status={chip.status} />
                      </StaggerItem>
                    ))}
                  </ul>
                ) : null}
              </Stagger>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="run-progress" aria-hidden="true">
        <span key={`${index}-${autoplay}`} className={autoplay ? "is-running" : ""} style={{ animationDuration: `${seconds}s` }} />
      </div>

      <div className="run-controls">
        <PressButton type="button" className="button" onClick={() => go(index - 1)}>
          Back
        </PressButton>
        <PressButton
          type="button"
          className="button primary"
          onClick={() => {
            if (explore) {
              leaveExplore();
              setPlaying(true);
            } else setPlaying((value) => !value);
          }}
          aria-pressed={autoplay}
          disabled={reduceMotion}
        >
          {autoplay ? "Pause" : "Play"}
        </PressButton>
        <PressButton type="button" className="button" onClick={() => go(index + 1)}>
          Next
        </PressButton>
        <ul className="run-sections">
          {SECTIONS.map((section) => (
            <li key={section}>
              <button type="button" aria-current={section === stop.section ? "step" : undefined} onClick={() => go(STOPS.findIndex((item) => item.section === section))}>
                {section}
                {section === stop.section ? <motion.span layoutId="run-section-indicator" className="nav-indicator" transition={SPRING} /> : null}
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
