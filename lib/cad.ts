/**
 * Decoder for the CAD piece files in /public/cad.
 * Each file holds the triangles of one piece of the 1:20 model:
 *   pos — base64 of little-endian int16 x,y,z per vertex, in units of `unit_mm` millimeters
 *   col — base64 of one RGB byte triple per triangle
 * Kept free of three.js so it can be unit tested with plain Node.
 */

export interface CadPieceFile {
  unit_mm: number;
  triangles: number;
  pos: string;
  col: string;
}

export interface CadPiece {
  /** x,y,z per vertex in millimeters, three vertices per triangle */
  positions: Float32Array;
  /** sRGB r,g,b per triangle, 0..1 */
  triangleColors: Float32Array;
  triangles: number;
}

const MAX_TRIANGLES = 400_000; // far above the largest real piece; guards against a corrupt file

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Validates the JSON at the trust boundary; throws with context instead of rendering garbage. */
export function parseCadPieceFile(value: unknown, name: string): CadPieceFile {
  if (!isRecord(value)) throw new Error(`CAD piece "${name}": not an object`);
  const { unit_mm, triangles, pos, col } = value;
  if (typeof unit_mm !== "number" || !(unit_mm > 0)) throw new Error(`CAD piece "${name}": bad unit_mm`);
  if (typeof triangles !== "number" || !Number.isInteger(triangles) || triangles < 1 || triangles > MAX_TRIANGLES) {
    throw new Error(`CAD piece "${name}": bad triangle count`);
  }
  if (typeof pos !== "string" || typeof col !== "string") throw new Error(`CAD piece "${name}": missing pos/col`);
  return { unit_mm, triangles, pos, col };
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function decodeCadPiece(file: CadPieceFile, name: string): CadPiece {
  const posBytes = base64ToBytes(file.pos);
  const colBytes = base64ToBytes(file.col);
  const expectedPos = file.triangles * 9 * 2; // 3 vertices x 3 coordinates x 2 bytes
  const expectedCol = file.triangles * 3;
  if (posBytes.length !== expectedPos || colBytes.length !== expectedCol) {
    throw new Error(
      `CAD piece "${name}": size mismatch (pos ${posBytes.length}/${expectedPos}, col ${colBytes.length}/${expectedCol})`,
    );
  }
  const view = new DataView(posBytes.buffer, posBytes.byteOffset, posBytes.byteLength);
  const positions = new Float32Array(file.triangles * 9);
  for (let i = 0; i < positions.length; i++) positions[i] = view.getInt16(i * 2, true) * file.unit_mm;
  const triangleColors = new Float32Array(expectedCol);
  for (let i = 0; i < expectedCol; i++) triangleColors[i] = (colBytes[i] ?? 0) / 255;
  return { positions, triangleColors, triangles: file.triangles };
}
