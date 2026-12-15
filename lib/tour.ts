/**
 * The full-screen habitat tour: the pure rules for where the visitor is and where the camera looks.
 *
 * The tour is a line of stops (rendered 360-degree views, content/tourViews.ts). One number, the position,
 * says where the visitor is: 3.4 means 40% of the way through stop 3. Scrolling moves the position.
 * For most of a stop the camera drifts across the room; in the last part it pushes forward and the next
 * room fades in. Position -1 to 0 is the opening blueprint card. No React or WebGL here, so it can be tested.
 */
export interface TourView {
  id: number;
  name: string;
  section: string;
  image: string;
  /** where the camera starts looking, radians */
  yaw: number;
  pitch: number;
  /** how far the camera drifts sideways during the stop, radians */
  pan: number;
  /** lens: half-width of the view as a tangent; smaller is closer */
  zoom: number;
  /** the sky is in sight, so the sunset is painted in */
  outdoor: boolean;
  text: string;
}

/** share of each stop spent looking around before the move to the next one begins */
export const DWELL = 0.7;
export const INTRO_START = -1;

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** The furthest the position may go: the end of the last stop's look-around. */
export function tourEnd(count: number): number {
  return count <= 0 ? 0 : count - 1 + DWELL;
}

export function clampPosition(position: number, count: number): number {
  return Number.isFinite(position) ? clamp(position, INTRO_START, tourEnd(count)) : INTRO_START;
}

export interface TourFrame {
  /** the stop on screen */
  index: number;
  /** the stop fading in, or the same stop when none is */
  next: number;
  /** 0 to 1 through the look-around */
  dwell: number;
  /** 0 to 1 through the fade to the next stop */
  blend: number;
  /** 1 while the opening card fully covers the view, 0 once it has gone */
  intro: number;
}

export function tourFrame(position: number, count: number): TourFrame {
  if (count <= 0) return { index: 0, next: 0, dwell: 0, blend: 0, intro: 1 };
  const p = clampPosition(position, count);
  if (p < 0) return { index: 0, next: 0, dwell: 0, blend: 0, intro: smooth(clamp(-p * 1.6, 0, 1)) };
  const index = Math.min(count - 1, Math.floor(p));
  const part = p - index;
  const last = index === count - 1;
  const blend = last ? 0 : smooth(clamp((part - DWELL) / (1 - DWELL), 0, 1));
  return { index, next: blend > 0 ? index + 1 : index, dwell: clamp(part / DWELL, 0, 1), blend, intro: 0 };
}

export interface TourCamera {
  yaw: number;
  pitch: number;
  lens: number;
}

/**
 * Where the camera looks at a stop. `dwell` drifts it across the room; `push` (0 to 1) moves it forward on the
 * way out, and `arrive` (1 to 0) lets it settle on the way in, so a change of room feels like moving ahead.
 */
export function viewCamera(view: TourView, dwell: number, push = 0, arrive = 0): TourCamera {
  const eased = smooth(clamp(dwell, 0, 1));
  const lens = view.zoom * (1.07 - 0.14 * eased) * (1 - 0.3 * clamp(push, 0, 1)) * (1 + 0.28 * clamp(arrive, 0, 1));
  return { yaw: view.yaw + view.pan * (eased - 0.5), pitch: view.pitch + 0.048 * (eased - 0.5), lens };
}

/** The first stop of each section, in order, for the chapter marks. */
export function sectionStarts(views: readonly TourView[]): { section: string; index: number }[] {
  return views.flatMap((view, index) => (index === 0 || views[index - 1]!.section !== view.section ? [{ section: view.section, index }] : []));
}
