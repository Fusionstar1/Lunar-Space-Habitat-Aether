"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CONSOLE_ROOM, ELECTRONICS_NOTE, electronicsFor } from "@/content/roomElectronics";
import { FLOORS, ROOMS, roomAt, type FloorId, type Room } from "@/content/rooms";
import { parseRoomLink } from "@/lib/roomLink";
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

interface HabitatExplorerProps {
  /** opens the full-screen tour; the button on the model is shown only when this is given */
  onPlayTour?: () => void;
}

export function HabitatExplorer({ onPlayTour }: HabitatExplorerProps) {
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
    if (floor && !room) stage.view.pitch = Math.max(stage.view.pitch, 0.85); // look down into the rooms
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
      stage.onFrame = () => {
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

  const resetView = () => {
    const stage = stageRef.current;
    if (!stage) return;
    Object.assign(stage.view, { yaw: -0.6, pitch: 0.6, zoom: 1 });
    chooseMode("whole");
  };

  return (
    <section ref={sectionRef} className="explorer" aria-label="Interactive habitat model">
      <div className="explorer-stage">
        <canvas ref={canvasRef} aria-label="3D CAD model of the habitat. Drag to turn it in any direction. Click a floor, then a room." />
        {loadState === "loading" ? <p className="viewer-msg">Loading the CAD model…</p> : null}
        <ModelHint areaRef={sectionRef} ready={loadState === "ready"} detail={room ? "Pick another room, or drag to turn it" : floor ? "Pick a room to read about it" : "Pick a floor to look inside"} />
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
        {onPlayTour && loadState !== "loading" ? (
          <button type="button" className="tour-play" onClick={onPlayTour}>
            <span className="tour-play-icon" aria-hidden="true">
              <i />
              <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            </span>
            <span className="tour-play-text">
              <strong>Play tour</strong>
              <span>Walk through the inside, room by room</span>
            </span>
          </button>
        ) : null}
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
