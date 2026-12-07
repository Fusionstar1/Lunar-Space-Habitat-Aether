"use client";

import { useEffect, useRef, useState } from "react";
import { FLOORS, ROOMS, roomAt, type FloorId, type Room } from "@/content/rooms";
import { createRoomMarker, createStage, FLOOR_TOP_MM, PLAN_DEPTH_M, PLAN_WIDTH_M, placeLabels, WALL_MM, type Stage } from "@/lib/stage";
import { StatusLabel } from "./StatusLabel";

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

function applyView(stage: Stage, mode: ViewMode, room: Room | null) {
  const { view } = stage;
  const center = { x: PLAN_WIDTH_M / 2, y: PLAN_DEPTH_M / 2 };
  if (mode === "whole") Object.assign(view, { floor2Lift: 0, crownLift: 0, floor2Opacity: 1, crownOpacity: 1, distance: 1900, focus: { ...center, z: 150 } });
  else if (mode === "exploded") Object.assign(view, { floor2Lift: 230, crownLift: 430, floor2Opacity: 1, crownOpacity: 1, distance: 2500, focus: { ...center, z: 300 } });
  else if (mode === 1) Object.assign(view, { floor2Lift: 200, crownLift: 400, floor2Opacity: 0, crownOpacity: 0, distance: 1700, focus: { ...center, z: 40 } });
  else Object.assign(view, { floor2Lift: 0, crownLift: 220, floor2Opacity: 1, crownOpacity: 0, distance: 1750, focus: { ...center, z: 190 } });
  if (room) Object.assign(view, { distance: 1050, focus: { ...room.label, z: FLOOR_TOP_MM[room.floor] + 40 } });
}

export function HabitatExplorer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const labelRefs = useRef(new Map<string, HTMLButtonElement>());
  const selection = useRef<{ mode: ViewMode; roomId: string | null; hoverId: string | null }>({ mode: "whole", roomId: null, hoverId: null });
  const [mode, setMode] = useState<ViewMode>("whole");
  const [roomId, setRoomId] = useState<string | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");

  const floor: FloorId | null = mode === 1 || mode === 2 ? mode : null;
  const room = ROOMS.find((item) => item.id === roomId) ?? null;
  const floorInfo = FLOORS.find((item) => item.id === floor) ?? null;
  const floorRooms = floor ? ROOMS.filter((item) => item.floor === floor) : [];

  const chooseMode = (next: ViewMode) => {
    setMode(next);
    setRoomId(null);
  };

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
      const selectedMarker = createRoomMarker(stage, 0x6ea8ff, 3);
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
            return [{ element, point: item.floor === currentMode ? stage.project(item.label.x, item.label.y, FLOOR_TOP_MM[item.floor] + WALL_MM + 14) : null }];
          }),
        );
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
    <section className="explorer" aria-label="Interactive habitat model">
      <div className="explorer-stage">
        <canvas ref={canvasRef} aria-label="3D CAD model of the habitat. Drag to turn it in any direction. Click a floor, then a room." />
        {loadState === "loading" ? <p className="viewer-msg">Loading the CAD model…</p> : null}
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
        </div>
        <div className="stage-bar">
          <div className="segmented" role="group" aria-label="View">
            {VIEW_BUTTONS.map((button) => (
              <button key={button.label} type="button" aria-pressed={mode === button.mode} onClick={() => chooseMode(button.mode)}>
                {button.label}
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

      <div className="explorer-panel" aria-live="polite">
        {room ? (
          <div className="panel-body" key={room.id}>
            <button type="button" className="panel-back" onClick={() => setRoomId(null)}>
              ← {floorInfo?.name ?? "Floor"}
            </button>
            <h3>{room.name}</h3>
            <p className="panel-meta">{room.area}</p>
            <p>{room.purpose}</p>
            <p>
              <span className="run-label">In the room</span>
              {room.inside}
            </p>
            {room.monitors ? (
              <p>
                <span className="run-label">The agent monitors</span>
                {room.monitors}
              </p>
            ) : null}
            {room.adapts ? (
              <p>
                <span className="run-label">The agent adapts</span>
                {room.adapts}
              </p>
            ) : null}
            {room.note ? <p className="run-note">{room.note}</p> : null}
            {room.parts ? (
              <ul className="run-chips">
                {room.parts.map((part) => (
                  <li key={part.name}>
                    {part.name} <StatusLabel status={part.status} />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : floorInfo ? (
          <div className="panel-body" key={floorInfo.id}>
            <button type="button" className="panel-back" onClick={() => chooseMode("whole")}>
              ← Whole model
            </button>
            <h3>{floorInfo.name}</h3>
            <p className="panel-meta">{floorInfo.size}</p>
            <p>{floorInfo.summary}</p>
            <p className="run-label">Pick a room</p>
            <ul className="room-list">
              {floorRooms.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => setRoomId(item.id)}>
                    <strong>{item.name}</strong>
                    <span className="panel-meta">{item.area}</span>
                    <span>{item.purpose}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="panel-body" key="whole">
            <h3>Explore the model</h3>
            <p>This is our real version 2 CAD (design of November 16). Drag to turn it in any direction. Pinch, or use + and −, to zoom.</p>
            <p className="run-label">Pick a floor</p>
            <ul className="room-list">
              {FLOORS.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => chooseMode(item.id)}>
                    <strong>{item.name}</strong>
                    <span className="panel-meta">{item.size}</span>
                    <span>{item.summary}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="panel-meta">Then pick a room, on the model or in the list, to see what is in it and what the agent does there.</p>
          </div>
        )}
      </div>
    </section>
  );
}
