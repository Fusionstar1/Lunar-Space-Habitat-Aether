"use client";

import { motion } from "motion/react";
import { ROOMS, type FloorId } from "@/content/rooms";

/**
 * A floor drawn as a 2D blueprint from the same room rectangles the CAD model uses: walls, room names and
 * overall size. The full-screen tour opens on these. Each plan draws itself in.
 */
const PLAN_SCALE = 60; // drawing units per meter
const PLAN_PAD = 80;

export function BlueprintPlan({ floor }: { floor: FloorId }) {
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
