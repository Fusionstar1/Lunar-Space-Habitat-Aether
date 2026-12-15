"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CONSOLE_ROOM, ELECTRONICS_NOTE, electronicsFor } from "@/content/roomElectronics";
import { FLOORS, ROOMS, roomAt, type FloorId, type Room } from "@/content/rooms";
import { parseRoomLink } from "@/lib/roomLink";
import { buildTour, stepStart, tourPosition, tourSeconds, type TourStep } from "@/lib/tour";
import { createRoomMarker, createStage, FLOOR_TOP_MM, PLAN_DEPTH_M, PLAN_WIDTH_M, placeLabels, WALL_MM, type Stage } from "@/lib/stage";
import { ModelHint } from "./ModelHint";
import { GlowButton, PressButton, SPRING, Stagger, StaggerItem } from "./motion";
import { RoomChatDrawer } from "./RoomChat";
import { ElectronicsList } from "./RoomElectronics";

/**
 * The interactive CAD model on the Habitat page.
 * Pick a view, then a floor, then a room; the panel beside the model shows the details.
 * React owns the selection; the stage follows it through refs.
 */

type ViewMode = "whole" | "exploded" | FloorId;
type LoadState = "loading" | "ready" | "failed";

const VIEW_BUTTONS: readonly { mode: ViewMode; label: string }[] = [
  { mode: "whole", label: "Whole model" },
  { mode: "exploded", label: "Exploded" },
  { mode: 1, label: "Floor 1" },
  { mode: 2, label: "Floor 2" },
];
const FETCH_TIMEOUT_MS = 20_000;
const TOUR = buildTour(ROOMS);
const TOUR_MINUTES = Math.max(1, Math.round(tourSeconds(TOUR) / 60));
const TOUR_TICK_MS = 100;
const TOUR_MAX_STEP_S = 1.5; // the most one late tick may add, so a stalled tab cannot skip whole stops

const MM_PER_M = 50; // 1:20 model
const CONSOLE_PARTS = electronicsFor(CONSOLE_ROOM);

function applyView(stage: Stage, mode: ViewMode, room: Room | null) {
  const { view } = stage;
  const center = { x: PLAN_WIDTH_M / 2, y: PLAN_DEPTH_M / 2 };
  if (mode === "whole") Object.assign(view, { floor2Lift: 0, crownLift: 0, floor2Opacity: 1, crownOpacity: 1, distance: 1900, focus: { ...center, z: 150 } });
  else if (mode === "exploded") Object.assign(view, { floor2Lift: 230, crownLift: 430, floor2Opacity: 1, crownOpacity: 1, distance: 2500, focus: { ...center, z: 300 } });
  else if (mode === 1) Object.assign(view, { floor2Lift: 200, crownLift: 400, floor2Opacity: 0, crownOpacity: 0, distance: 1700, focus: { ...center, z: 40 } });
  else Object.assign(view, { floor2Lift: 0, crownLift: 220, floor2Opacity: 1, crownOpacity: 0, distance: 1750, focus: { ...center, z: 190 } });
  if (room) Object.assign(view, { distance: 1050, focus: { ...room.label, z: FLOOR_TOP_MM[room.floor] + 40 } });
}

/**
 * A floor drawn as a 2D blueprint from the same room rectangles the model uses: walls, room names and overall size.
 * The tour opens on these. Each plan draws itself in, then pulls back and fades as the next thing arrives.
 */
const PLAN_SCALE = 60; // drawing units per meter
const PLAN_PAD = 80;

function BlueprintPlan({ floor }: { floor: FloorId }) {
  const rooms = ROOMS.filter((item) => item.floor === floor);
  const rects = rooms.flatMap((item) => item.rects);
  const x0 = Math.min(...rects.map((rect) => rect.x0));
  const x1 = Math.max(...rects.map((rect) => rect.x1));
  const y0 = Math.min(...rects.map((rect) => rect.y0));
  const y1 = Math.max(...rects.map((rect) => rect.y1));
  const u = (meters: number) => meters * PLAN_SCALE;
  const width = u(x1 - x0);
  const depth = u(y1 - y0);
  const meters = (value: number) => `${Number(value.toFixed(1))} m`;
  return (
    <motion.svg className="blueprint-plan" viewBox={`${u(x0) - PLAN_PAD} ${u(y0) - PLAN_PAD} ${width + PLAN_PAD * 2} ${depth + PLAN_PAD * 2}`} aria-hidden="true" initial={{ opacity: 0, scale: 1.18 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.7, ease: "easeIn" } }} transition={{ duration: 0.8, ease: "easeOut" }}>
      <rect className="blueprint-outline" x={u(x0)} y={u(y0)} width={width} height={depth} pathLength={1} />
      {rooms.flatMap((item) => item.rects.map((rect, index) => <rect key={`${item.id}-${index}`} className="blueprint-room" x={u(rect.x0)} y={u(rect.y0)} width={u(rect.x1 - rect.x0)} height={u(rect.y1 - rect.y0)} pathLength={1} />))}
      {rooms.map((item) => (
        <text key={item.id} className="blueprint-name" x={u(item.label.x)} y={u(item.label.y)}>
          {item.name}
        </text>
      ))}
      <g className="blueprint-dim">
        <path d={`M${u(x0)} ${u(y1) + 34}H${u(x1)}M${u(x0)} ${u(y1) + 26}v16M${u(x1)} ${u(y1) + 26}v16`} />
        <text x={u(x0) + width / 2} y={u(y1) + 62}>{meters(x1 - x0)}</text>
        <path d={`M${u(x0) - 34} ${u(y0)}V${u(y1)}M${u(x0) - 42} ${u(y0)}h16M${u(x0) - 42} ${u(y1)}h16`} />
        <text x={u(x0) - 50} y={u(y0) + depth / 2} transform={`rotate(-90 ${u(x0) - 50} ${u(y0) + depth / 2})`}>{meters(y1 - y0)}</text>
      </g>
    </motion.svg>
  );
}

interface HabitatExplorerProps {
  /** goes up by one each time the visitor asks for the tour from outside this component */
  tourSignal?: number;
}

export function HabitatExplorer({ tourSignal = 0 }: HabitatExplorerProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const linked = useRef(false); // the page was opened by a link to a floor or room
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const labelRefs = useRef(new Map<string, HTMLButtonElement>());
  const partRefs = useRef(new Map<string, HTMLButtonElement>());
  const selection = useRef<{ mode: ViewMode; roomId: string | null; hoverId: string | null }>({ mode: "whole", roomId: null, hoverId: null });
  const [mode, setMode] = useState<ViewMode>("whole");
  const [roomId, setRoomId] = useState<string | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [chatOpen, setChatOpen] = useState(false);
  const [partId, setPartId] = useState<string | null>(null);
  // The guided tour (lib/tour.ts): which step is showing, or null when the visitor is exploring freely.
  const [tour, setTour] = useState<{ index: number; paused: boolean } | null>(null);
  const [tourProgress, setTourProgress] = useState(0);
  const tourLive = useRef({ running: false, pitch: 0.6 }); // read by the draw loop
  const tourElapsed = useRef(0);

  const floor: FloorId | null = mode === 1 || mode === 2 ? mode : null;
  const room = ROOMS.find((item) => item.id === roomId) ?? null;
  const floorInfo = FLOORS.find((item) => item.id === floor) ?? null;
  const floorRooms = floor ? ROOMS.filter((item) => item.floor === floor) : [];
  const roomParts = room ? electronicsFor(room.id) : [];

  const chooseMode = (next: ViewMode) => {
    setMode(next);
    setRoomId(null);
  };

  // A link such as /habitat?room=greenhouse (the home map makes these) opens straight on that room.
  useEffect(() => {
    const target = parseRoomLink(window.location.search);
    if (!target) return;
    setMode(target.floor);
    setRoomId(target.roomId);
    linked.current = true;
  }, []);

  // Bring the model into view for such a link, and again once it has loaded (the page above it can still be settling).
  useEffect(() => {
    if (!linked.current) return;
    const frame = requestAnimationFrame(() => sectionRef.current?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(frame);
  }, [loadState, roomId]);

  // A chat belongs to one room; close it when the room changes.
  useEffect(() => {
    setChatOpen(false);
    setPartId(null);
  }, [roomId]);

  // Push the selection to the stage.
  useEffect(() => {
    selection.current.mode = mode;
    selection.current.roomId = roomId;
    const stage = stageRef.current;
    if (!stage) return;
    applyView(stage, mode, room);
    if (mode !== "whole") stage.view.autoRotate = false;
    if (floor && !room && !tourLive.current.running) stage.view.pitch = Math.max(stage.view.pitch, 0.85); // look down into the rooms
  }, [mode, roomId, room, floor, loadState]);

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
      const selectedMarker = createRoomMarker(stage, 0x62e3b3, 3);
      const hoverMarker = createRoomMarker(stage, 0xffffff, 3);
      stageRef.current = stage;

      stage.onClick = (hit) => {
        if (!hit) return;
        const current = selection.current.mode;
        if (current === "whole" || current === "exploded") {
          setMode(hit.floor);
          setRoomId(null);
          return;
        }
        if (hit.floor !== current) return;
        const picked = roomAt(current, hit.x, hit.y);
        if (picked) setRoomId(picked.id);
      };
      stage.onHover = (hit) => {
        const current = selection.current.mode;
        const hovered = hit && (current === 1 || current === 2) && hit.floor === current ? roomAt(current, hit.x, hit.y) : undefined;
        selection.current.hoverId = hovered?.id ?? null;
        canvas.style.cursor = hit && (hovered || current === "whole" || current === "exploded") ? "pointer" : "grab";
      };
      stage.onFrame = (dt) => {
        // During the tour the camera drifts round the model and eases to each step's tilt, so nothing jumps.
        if (tourLive.current.running) {
          if (!stage.view.autoRotate) stage.view.yaw += dt * 0.11;
          stage.view.pitch += (tourLive.current.pitch - stage.view.pitch) * Math.min(1, dt * 1.8);
        }
        const { mode: currentMode, roomId: selectedId, hoverId } = selection.current;
        const selected = ROOMS.find((item) => item.id === selectedId) ?? null;
        const hovered = hoverId && hoverId !== selectedId ? (ROOMS.find((item) => item.id === hoverId) ?? null) : null;
        selectedMarker.show(selected);
        hoverMarker.show(hovered, 0.14);
        // Room labels ride above the walls of the floor being looked at.
        const ordered = [...ROOMS].sort((a, b) => Number(b.id === selectedId) - Number(a.id === selectedId));
        placeLabels(
          ordered.flatMap((item) => {
            const element = labelRefs.current.get(item.id);
            if (!element) return [];
            return [{ element, point: item.floor === currentMode && !selected ? stage.project(item.label.x, item.label.y, FLOOR_TOP_MM[item.floor] + WALL_MM + 14) : null }];
          }),
        );
        // Numbered electronics markers sit at each part's own place in the selected room.
        const parts = selected ? electronicsFor(selected.id) : [];
        for (const [id, element] of partRefs.current) {
          const part = parts.find((item) => item.id === id);
          const point = part?.pos && selected ? stage.project(part.pos[0], part.pos[1], FLOOR_TOP_MM[selected.floor] + part.pos[2] * MM_PER_M) : null;
          if (!point || !point.visible) {
            element.style.visibility = "hidden";
            continue;
          }
          element.style.visibility = "visible";
          element.style.transform = `translate(-50%, -50%) translate(${point.left.toFixed(1)}px, ${point.top.toFixed(1)}px)`;
        }
      };
      cleanup = () => {
        stageRef.current = null;
        selectedMarker.dispose();
        hoverMarker.dispose();
        stage.dispose();
      };
      setLoadState("ready");
    })()
      .catch((error: unknown) => {
        if (!disposed) {
          console.error("Habitat explorer failed", error);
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

  const endTour = useCallback(() => {
    tourLive.current.running = false;
    setTour(null);
    setMode("whole");
    setRoomId(null);
    if (stageRef.current) stageRef.current.view.autoRotate = true;
  }, []);

  const startTour = useCallback(() => {
    if (!stageRef.current) return;
    tourElapsed.current = 0;
    tourLive.current = { running: true, pitch: TOUR[0]?.pitch ?? 0.6 };
    setTourProgress(0);
    setTour({ index: 0, paused: false });
    sectionRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, []);

  const skipStep = (by: 1 | -1) => {
    if (!tour) return;
    // count from the clock, not from the last drawn step, so two quick presses move two stops
    const index = Math.max(0, tourPosition(TOUR, tourElapsed.current).index + by);
    if (index >= TOUR.length) return endTour();
    tourElapsed.current = stepStart(TOUR, index) + 0.01;
    setTourProgress(tourPosition(TOUR, tourElapsed.current).progress);
    setTour({ ...tour, index });
  };

  // The tour clock.
  useEffect(() => {
    if (!tour || tour.paused) return;
    // Real time, not tick counting: on a slow computer the ticks come late, and the tour must still keep its pace.
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const passed = Math.min((now - last) / 1000, TOUR_MAX_STEP_S);
      last = now;
      if (document.hidden) return;
      tourElapsed.current += passed;
      const position = tourPosition(TOUR, tourElapsed.current);
      setTourProgress(position.progress);
      if (position.done) endTour();
      else setTour((current) => (current && current.index !== position.index ? { ...current, index: position.index } : current));
    }, TOUR_TICK_MS);
    return () => window.clearInterval(timer);
  }, [tour, endTour]);

  // Show each step as the tour reaches it.
  const tourIndex = tour ? tour.index : null;
  useEffect(() => {
    if (tourIndex === null) return;
    const step: TourStep | undefined = TOUR[tourIndex];
    const stage = stageRef.current;
    if (!step || !stage) return;
    tourLive.current.pitch = step.pitch;
    stage.view.autoRotate = step.kind === "reveal" || step.kind === "outro";
    if (step.kind === "room" && step.floor && step.roomId) {
      setMode(step.floor);
      setRoomId(step.roomId);
    } else {
      // while a drawn plan is on screen the model waits underneath on the same floor, seen from above,
      // so that when the plan pulls back the model is already in the matching position
      setMode(step.kind === "exploded" ? "exploded" : (step.kind === "floor" || step.kind === "plan") && step.floor ? step.floor : "whole");
      setRoomId(null);
    }
  }, [tourIndex]);

  // Taking hold of the model ends the tour and hands control back.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!tour || !canvas) return;
    canvas.addEventListener("pointerdown", endTour);
    return () => canvas.removeEventListener("pointerdown", endTour);
  }, [tour, endTour]);

  // A Play tour press from outside (the bar above the model) starts it once the model is ready.
  useEffect(() => {
    if (tourSignal > 0 && loadState === "ready") startTour();
  }, [tourSignal, loadState, startTour]);

  const tourStep = tour ? TOUR[tour.index] : undefined;
  const planFloor = tourStep?.kind === "plan" ? (tourStep.floor ?? null) : null; // a drawn floor plan is showing instead of the model

  const resetView = () => {
    const stage = stageRef.current;
    if (!stage) return;
    Object.assign(stage.view, { yaw: -0.6, pitch: 0.6, zoom: 1 });
    chooseMode("whole");
  };

  return (
    <section ref={sectionRef} className="explorer" aria-label="Interactive habitat model">
      <div className={`explorer-stage${planFloor ? " is-blueprint" : ""}${tour ? " is-touring" : ""}`}>
        <canvas ref={canvasRef} aria-label="3D CAD model of the habitat. Drag to turn it in any direction. Click a floor, then a room." />
        {loadState === "loading" ? <p className="viewer-msg">Loading the CAD model…</p> : null}
        <ModelHint areaRef={sectionRef} ready={loadState === "ready" && !tour} detail={room ? "Pick another room, or drag to turn it" : floor ? "Pick a room to read about it" : "Pick a floor to look inside"} />
        {loadState === "failed" ? <p className="viewer-msg">The 3D view could not start in this browser. The room list beside it and the floor plans below show the same model.</p> : null}
        <div className="stage-labels">
          {ROOMS.map((item) => (
            <button
              key={item.id}
              type="button"
              tabIndex={item.floor === floor ? 0 : -1}
              className={`stage-label${item.id === roomId ? " is-on" : ""}`}
              ref={(element) => {
                if (element) labelRefs.current.set(item.id, element);
                else labelRefs.current.delete(item.id);
              }}
              onClick={() => setRoomId(item.id)}
            >
              {item.name}
            </button>
          ))}
          {roomParts.map((item, index) =>
            item.pos ? (
              <button
                key={item.id}
                type="button"
                title={item.part.name}
                aria-label={`${item.part.name}: ${item.where}`}
                className={`part-marker part-dot-${item.part.status === "On hand" ? "have" : item.part.status === "Planned" ? "plan" : "idea"}${item.id === partId ? " is-on" : ""}`}
                ref={(element) => {
                  if (element) partRefs.current.set(item.id, element);
                  else partRefs.current.delete(item.id);
                }}
                onClick={() => setPartId(item.id === partId ? null : item.id)}
              >
                {index + 1}
              </button>
            ) : null,
          )}
        </div>
        {loadState === "ready" && !tour ? (
          <button type="button" className="tour-play" onClick={startTour}>
            <span className="tour-play-icon" aria-hidden="true">
              <i />
              <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            </span>
            <span className="tour-play-text">
              <strong>Play tour</strong>
              <span>Blueprint to every room · about {TOUR_MINUTES} min</span>
            </span>
          </button>
        ) : null}
        <AnimatePresence>{planFloor ? <BlueprintPlan key={planFloor} floor={planFloor} /> : null}</AnimatePresence>
        <AnimatePresence>
          {tour && tourStep ? (
            <motion.div className="tour-hud" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              <div className="tour-caption" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.div key={tour.index} initial={{ opacity: 0, y: 12, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.2 } }} transition={{ duration: 0.55, ease: "easeOut" }}>
                    <span className="tour-kicker">{tourStep.kicker}</span>
                    <strong className="tour-title">{tourStep.title}</strong>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="tour-controls segmented" role="group" aria-label="Tour controls">
                <button type="button" aria-label="Previous stop" onClick={() => skipStep(-1)}>
                  ‹
                </button>
                <button type="button" onClick={() => setTour({ ...tour, paused: !tour.paused })}>
                  {tour.paused ? "Resume" : "Pause"}
                </button>
                <button type="button" aria-label="Next stop" onClick={() => skipStep(1)}>
                  ›
                </button>
                <button type="button" onClick={endTour}>
                  Exit tour
                </button>
              </div>
              <i className="tour-progress" style={{ scale: `${tourProgress} 1` }} />
            </motion.div>
          ) : null}
        </AnimatePresence>
        <div className="stage-bar">
          <div className="segmented" role="group" aria-label="View">
            {VIEW_BUTTONS.map((button) => (
              <button key={button.label} type="button" aria-pressed={mode === button.mode} onClick={() => chooseMode(button.mode)}>
                {mode === button.mode ? <motion.span layoutId="view-pill" className="segmented-pill" transition={SPRING} /> : null}
                <span>{button.label}</span>
              </button>
            ))}
          </div>
          <div className="segmented" role="group" aria-label="Zoom">
            <button type="button" aria-label="Zoom in" onClick={() => stageRef.current?.zoomBy(0.8)}>
              +
            </button>
            <button type="button" aria-label="Zoom out" onClick={() => stageRef.current?.zoomBy(1.25)}>
              −
            </button>
            <button type="button" onClick={resetView}>
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="explorer-panel">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            className="panel-body"
            key={room ? room.id : floorInfo ? `floor-${floorInfo.id}` : "whole"}
            initial={{ opacity: 0, x: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: -10, filter: "blur(4px)", transition: { duration: 0.12 } }}
            transition={SPRING}
          >
            {room ? (
              <>
                <button type="button" className="panel-back" onClick={() => setRoomId(null)}>
                  ← {floorInfo?.name ?? "Floor"}
                </button>
                <div className="panel-title">
                  <div>
                    <h3>{room.name}</h3>
                    <p className="panel-meta">
                      Floor {room.floor} · {room.area}
                    </p>
                  </div>
                  <PressButton type="button" className="button chat-toggle" aria-expanded={chatOpen} onClick={() => setChatOpen((value) => !value)}>
                    {chatOpen ? "Close chat" : "Ask about this room"}
                  </PressButton>
                </div>
                <RoomChatDrawer room={room} open={chatOpen} />
                <Stagger immediate className="panel-sections">
                  <StaggerItem>
                    <p className="panel-lead">{room.purpose}</p>
                  </StaggerItem>
                  <StaggerItem>
                    <span className="run-label">Why it is designed this way</span>
                    <p>{room.design}</p>
                  </StaggerItem>
                  <StaggerItem>
                    <span className="run-label">What is in it</span>
                    <ul className="panel-list">
                      {room.features.map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                  </StaggerItem>
                  <StaggerItem>
                    <span className="run-label">A normal day</span>
                    <p>{room.dayToDay}</p>
                  </StaggerItem>
                  {room.monitors || room.adapts ? (
                    <StaggerItem className="panel-agent">
                      <span className="run-label">What the Aether agent does here · planned</span>
                      {room.monitors ? (
                        <p>
                          <strong>Monitors.</strong> {room.monitors}
                        </p>
                      ) : null}
                      {room.adapts ? (
                        <p>
                          <strong>Adapts.</strong> {room.adapts}
                        </p>
                      ) : null}
                    </StaggerItem>
                  ) : null}
                  <StaggerItem>
                    <span className="run-label">Electronics in this room · where each part goes and what it checks</span>
                    <ElectronicsList items={roomParts} activeId={partId} onPick={setPartId} />
                    <p className="run-note">The numbers match the markers on the model. {ELECTRONICS_NOTE}</p>
                  </StaggerItem>
                  {room.note ? (
                    <StaggerItem>
                      <p className="run-note">{room.note}</p>
                    </StaggerItem>
                  ) : null}
                </Stagger>
              </>
            ) : floorInfo ? (
              <>
                <button type="button" className="panel-back" onClick={() => chooseMode("whole")}>
                  ← Whole model
                </button>
                <h3>{floorInfo.name}</h3>
                <p className="panel-meta">{floorInfo.size}</p>
                <p>{floorInfo.summary}</p>
                <p className="run-label">Pick a room</p>
                <Stagger immediate as="ul" className="room-list">
                  {floorRooms.map((item) => (
                    <StaggerItem as="li" key={item.id}>
                      <GlowButton onClick={() => setRoomId(item.id)}>
                        <strong>{item.name}</strong>
                        <span className="panel-meta">{item.area}</span>
                        <span>{item.purpose}</span>
                      </GlowButton>
                    </StaggerItem>
                  ))}
                </Stagger>
              </>
            ) : (
              <>
                <h3>Explore the model</h3>
                <p>This is our CAD model in its current shape: paneled lower floor, glazed greenhouse and stepped roof. Drag to turn it in any direction. Pinch, or use + and −, to zoom.</p>
                <p className="run-label">Pick a floor</p>
                <Stagger immediate as="ul" className="room-list">
                  {FLOORS.map((item) => (
                    <StaggerItem as="li" key={item.id}>
                      <GlowButton onClick={() => chooseMode(item.id)}>
                        <strong>{item.name}</strong>
                        <span className="panel-meta">{item.size}</span>
                        <span>{item.summary}</span>
                      </GlowButton>
                    </StaggerItem>
                  ))}
                </Stagger>
                <p className="panel-meta">Then pick a room, on the model or in the list, to read about it, see where its electronics go and ask questions.</p>
                <p className="run-label">Control tray, in front of the model</p>
                <ElectronicsList items={CONSOLE_PARTS} activeId={partId} onPick={setPartId} />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
