import raw from "@/public/realistic/electronics.json";
import type { Status } from "./site";

/**
 * Where each electronic part sits in each room and what it checks.
 * One data file (public/realistic/electronics.json, written by tools/electronics_build.py) feeds both the CAD view
 * and the realistic tour, so the two can never disagree. It is validated here, at the boundary, before anything uses it.
 */

export type PartKind = "sensor" | "actuator" | "controller" | "power" | "driver";

export interface ElectronicPart {
  name: string;
  status: Status;
  kind: PartKind;
}

export interface Placement {
  id: string;
  partId: string;
  part: ElectronicPart;
  /** room id from content/rooms.ts, or "console" for the control tray outside the rooms */
  room: string;
  /** meters: x from the airlock end, y from the back wall, z above that floor; null for parts outside the rooms */
  pos: readonly [number, number, number] | null;
  where: string;
  does: string;
  checks: string;
  agent: string;
  model: string;
}

const STATUSES: readonly string[] = ["On hand", "Planned", "Concept"];
const KINDS: readonly string[] = ["sensor", "actuator", "controller", "power", "driver"];
export const CONSOLE_ROOM = "console";

function fail(message: string): never {
  throw new Error(`electronics.json: ${message}`);
}

function text(value: unknown, field: string, id: string): string {
  if (typeof value !== "string" || value.length === 0) fail(`placement "${id}" has no ${field}`);
  return value;
}

function parse(): { placements: readonly Placement[]; note: string } {
  const parts = new Map<string, ElectronicPart>();
  for (const [id, part] of Object.entries(raw.parts)) {
    if (!STATUSES.includes(part.status) || !KINDS.includes(part.kind)) fail(`part "${id}" has a bad status or kind`);
    parts.set(id, { name: part.name, status: part.status as Status, kind: part.kind as PartKind });
  }
  const seen = new Set<string>();
  const placements = raw.placements.map((item): Placement => {
    const part = parts.get(item.part) ?? fail(`placement "${item.id}" names unknown part "${item.part}"`);
    if (seen.has(item.id)) fail(`duplicate placement id "${item.id}"`);
    seen.add(item.id);
    const pos = item.pos;
    if (pos !== null && (pos.length !== 3 || pos.some((value) => typeof value !== "number" || !Number.isFinite(value)))) fail(`placement "${item.id}" has a bad position`);
    return {
      id: item.id,
      partId: item.part,
      part,
      room: text(item.room, "room", item.id),
      pos: pos === null ? null : [pos[0] ?? 0, pos[1] ?? 0, pos[2] ?? 0],
      where: text(item.where, "where", item.id),
      does: text(item.does, "does", item.id),
      checks: text(item.checks, "checks", item.id),
      agent: text(item.agent, "agent", item.id),
      model: text(item.model, "model", item.id),
    };
  });
  return { placements, note: raw.note };
}

const DATA = parse();

export const ELECTRONICS_NOTE = DATA.note;
export const PLACEMENTS = DATA.placements;

export function electronicsFor(roomId: string): readonly Placement[] {
  return PLACEMENTS.filter((item) => item.room === roomId);
}
