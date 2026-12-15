/**
 * The guided tour of the CAD model on the Habitat page: what it shows, in what order, and for how long.
 *
 * It opens on a drawn 2D plan of each floor, pulls back into the 3D model, lifts the floors apart, then glides through
 * every room of floor 1 and floor 2 and ends back outside. Kept free of React and three.js so the order and
 * timing can be tested; components/HabitatExplorer.tsx plays it.
 */
export type TourFloor = 1 | 2;

export type TourStepKind = "plan" | "reveal" | "exploded" | "floor" | "room" | "outro";

export interface TourStep {
  kind: TourStepKind;
  floor?: TourFloor;
  roomId?: string;
  /** small line above the title */
  kicker: string;
  title: string;
  seconds: number;
  /** camera tilt for this step, radians above the horizon */
  pitch: number;
}

export interface TourRoom {
  id: string;
  floor: TourFloor;
  name: string;
}

const SECONDS = { plan: 4.2, reveal: 3.2, exploded: 3.6, floor: 2.6, room: 3.4, outro: 3.4 } as const;
const FLOOR_TITLES: Record<TourFloor, string> = { 1: "The work floor", 2: "The quiet floor" };

export function buildTour(rooms: readonly TourRoom[]): TourStep[] {
  const floors = ([1, 2] as const).filter((floor) => rooms.some((room) => room.floor === floor));
  const steps: TourStep[] = [
    // the camera waits almost straight above while a plan is showing, so the model appears in the same view
    ...floors.map((floor): TourStep => ({ kind: "plan", floor, kicker: `Blueprint · floor ${floor}`, title: FLOOR_TITLES[floor], seconds: SECONDS.plan, pitch: 1.4 })),
    { kind: "reveal", kicker: "Lunar south pole", title: "The habitat", seconds: SECONDS.reveal, pitch: 0.55 },
    { kind: "exploded", kicker: "How it stacks", title: "Two floors and a roof", seconds: SECONDS.exploded, pitch: 0.42 },
  ];
  for (const floor of floors) {
    const onFloor = rooms.filter((room) => room.floor === floor);
    steps.push({ kind: "floor", floor, kicker: `Floor ${floor}`, title: FLOOR_TITLES[floor], seconds: SECONDS.floor, pitch: 0.95 });
    for (const room of onFloor) steps.push({ kind: "room", floor, roomId: room.id, kicker: `Floor ${floor}`, title: room.name, seconds: SECONDS.room, pitch: 0.8 });
  }
  steps.push({ kind: "outro", kicker: "Aether", title: "A home that looks after its crew", seconds: SECONDS.outro, pitch: 0.55 });
  return steps;
}

export function tourSeconds(steps: readonly TourStep[]): number {
  return steps.reduce((sum, step) => sum + step.seconds, 0);
}

/** When a step starts, in seconds from the beginning of the tour. */
export function stepStart(steps: readonly TourStep[], index: number): number {
  const clamped = Math.max(0, Math.min(index, steps.length));
  return tourSeconds(steps.slice(0, clamped));
}

export interface TourPosition {
  index: number;
  /** 0 to 1 through the whole tour */
  progress: number;
  done: boolean;
}

export function tourPosition(steps: readonly TourStep[], elapsed: number): TourPosition {
  const total = tourSeconds(steps);
  if (steps.length === 0 || total <= 0) return { index: 0, progress: 1, done: true };
  if (!(elapsed > 0)) return { index: 0, progress: 0, done: false }; // also covers NaN
  if (elapsed >= total) return { index: steps.length - 1, progress: 1, done: true };
  let start = 0;
  for (let index = 0; index < steps.length; index++) {
    start += steps[index]!.seconds;
    if (elapsed < start) return { index, progress: elapsed / total, done: false };
  }
  return { index: steps.length - 1, progress: 1, done: true };
}
