/**
 * The page switch is drawn as one printed newspaper sheet, "The Aether Gazette", with a panel per page.
 * This file holds the pure parts: where panels sit on the sheet and where the camera looks.
 * Kept free of the DOM so it can be unit tested.
 */

export const GAZETTE_EVENT = "aether:gazette";
/** Total length of the page switch, in milliseconds. */
export const GAZETTE_MS = 1150;
const COLUMNS = 3;
/** A panel is this fraction of the window, so the whole sheet stays small enough to draw quickly. */
const PANEL_FRACTION = 0.6;

export interface SheetLayout {
  panelWidth: number;
  panelHeight: number;
  gap: number;
  pad: number;
  mastHeight: number;
  width: number;
  height: number;
  /** zoom at which one panel exactly fills the window */
  fit: number;
  /** zoom at which the whole sheet width is in view */
  far: number;
}

export interface Point {
  x: number;
  y: number;
}

export function sheetLayout(viewWidth: number, viewHeight: number, cells: number): SheetLayout {
  if (!(viewWidth > 0) || !(viewHeight > 0) || !(cells > 0)) throw new RangeError("sheetLayout needs a positive window size and at least one cell");
  const panelWidth = viewWidth * PANEL_FRACTION;
  const panelHeight = viewHeight * PANEL_FRACTION;
  const gap = Math.max(16, viewWidth * 0.03);
  const pad = gap * 1.5;
  const mastHeight = panelHeight * 0.42;
  const rows = Math.ceil(cells / COLUMNS);
  const width = pad * 2 + COLUMNS * panelWidth + (COLUMNS - 1) * gap;
  const height = pad * 2 + mastHeight + rows * panelHeight + rows * gap;
  return { panelWidth, panelHeight, gap, pad, mastHeight, width, height, fit: 1 / PANEL_FRACTION, far: (viewWidth / width) * 1.04 };
}

/** Top-left corner of a cell on the sheet. */
export function cellOrigin(layout: SheetLayout, index: number): Point {
  const column = index % COLUMNS;
  const row = Math.floor(index / COLUMNS);
  return { x: layout.pad + column * (layout.panelWidth + layout.gap), y: layout.pad + layout.mastHeight + layout.gap + row * (layout.panelHeight + layout.gap) };
}

export function cellCenter(layout: SheetLayout, index: number): Point {
  const origin = cellOrigin(layout, index);
  return { x: origin.x + layout.panelWidth / 2, y: origin.y + layout.panelHeight / 2 };
}

/** CSS transform for a camera centered on a sheet point, with a zoom and a slight tilt. */
export function cameraTransform(viewWidth: number, viewHeight: number, center: Point, zoom: number, tiltDeg: number): string {
  return `translate(${(viewWidth / 2).toFixed(1)}px, ${(viewHeight / 2).toFixed(1)}px) rotate(${tiltDeg}deg) scale(${zoom.toFixed(4)}) translate(${(-center.x).toFixed(1)}px, ${(-center.y).toFixed(1)}px)`;
}

/** Ask for a newspaper switch to another page of this site (used by the ticket after it is punched). */
export function requestGazette(href: string): void {
  window.dispatchEvent(new CustomEvent<string>(GAZETTE_EVENT, { detail: href }));
}
