/**
 * The page switch is drawn as one printed newspaper page, "The Aether Gazette", with a story per site page.
 * This file holds the pure parts: where stories sit on the sheet and where the camera looks.
 * Kept free of the DOM so it can be unit tested.
 */

export const GAZETTE_EVENT = "aether:gazette";
/** Total length of the page switch, in milliseconds. */
export const GAZETTE_MS = 2000;

/** A box on the sheet, in sheet units (the sheet is 128 units wide). */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

export const SHEET_UNITS = { width: 128, height: 177 } as const;
export const MAST_RECT: Rect = { x: 4, y: 4, w: 120, h: 17 };
/** One box per story, in nav order. Laid out like a broadsheet: a wide lead, a tall side column, then smaller pieces. */
export const STORY_RECTS: readonly Rect[] = [
  { x: 4, y: 23, w: 80, h: 52 }, // front page lead
  { x: 84, y: 23, w: 40, h: 52 }, // problem & research (tall)
  { x: 4, y: 75, w: 60, h: 42 }, // habitat
  { x: 64, y: 75, w: 60, h: 42 }, // AI & sound
  { x: 4, y: 117, w: 40, h: 46 }, // electronics
  { x: 44, y: 117, w: 40, h: 46 }, // timeline
  { x: 84, y: 117, w: 40, h: 30 }, // team
];
export const AD_RECT: Rect = { x: 84, y: 147, w: 40, h: 16 };
export const FOOT_RECT: Rect = { x: 4, y: 163, w: 120, h: 10 };

/** How many window widths the sheet spans: wider on phones so the type stays a sensible size. */
const SHEET_SPAN = { landscape: 1.6, portrait: 2.6 } as const;
/** On a phone, zoom in until about this many units of a story fill the width, so the headline can be read. */
const PORTRAIT_UNITS_ACROSS = 38;

export interface SheetLayout {
  /** pixels per sheet unit */
  unit: number;
  width: number;
  height: number;
  /** zoom at which the whole sheet width is in view */
  far: number;
}

export interface Camera {
  center: Point; // in pixels on the sheet
  zoom: number;
}

export function sheetLayout(viewWidth: number, viewHeight: number): SheetLayout {
  if (!(viewWidth > 0) || !(viewHeight > 0)) throw new RangeError("sheetLayout needs a positive window size");
  const span = viewWidth >= viewHeight ? SHEET_SPAN.landscape : SHEET_SPAN.portrait;
  const unit = (viewWidth * span) / SHEET_UNITS.width;
  const width = SHEET_UNITS.width * unit;
  return { unit, width, height: SHEET_UNITS.height * unit, far: (viewWidth / width) * 1.04 };
}

/** Pixel box of a rect on the sheet. */
export function rectPixels(layout: SheetLayout, rect: Rect): { left: number; top: number; width: number; height: number } {
  return { left: rect.x * layout.unit, top: rect.y * layout.unit, width: rect.w * layout.unit, height: rect.h * layout.unit };
}

/**
 * Where the camera rests on a story: the whole story in view when it fits at a readable size,
 * otherwise (phones) zoomed in on its top-left corner, where the headline is.
 */
export function storyCamera(layout: SheetLayout, viewWidth: number, viewHeight: number, rect: Rect): Camera {
  const box = rectPixels(layout, rect);
  const contain = Math.min(viewWidth / box.width, viewHeight / box.height) * 0.97;
  const readable = viewWidth < viewHeight ? viewWidth / (PORTRAIT_UNITS_ACROSS * layout.unit) : 0;
  const zoom = Math.max(contain, readable);
  const halfWidth = Math.min(box.width / 2, viewWidth / (2 * zoom));
  const halfHeight = Math.min(box.height / 2, viewHeight / (2 * zoom));
  return { center: { x: box.left + halfWidth, y: box.top + halfHeight }, zoom };
}

/** CSS transform for a camera centered on a sheet point, with a zoom and a slight tilt. */
export function cameraTransform(viewWidth: number, viewHeight: number, center: Point, zoom: number, tiltDeg: number): string {
  return `translate(${(viewWidth / 2).toFixed(1)}px, ${(viewHeight / 2).toFixed(1)}px) rotate(${tiltDeg}deg) scale(${zoom.toFixed(4)}) translate(${(-center.x).toFixed(1)}px, ${(-center.y).toFixed(1)}px)`;
}

/** Ask for a newspaper switch to another page of this site (used by the ticket after it is punched). */
export function requestGazette(href: string): void {
  window.dispatchEvent(new CustomEvent<string>(GAZETTE_EVENT, { detail: href }));
}
