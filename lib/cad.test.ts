import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { decodeCadPiece, parseCadPieceFile } from "./cad.ts";

// Intent: prove the decoder reads a real piece correctly and refuses malformed input.

test("decodes a real piece inside the 1:20 model bounds", () => {
  const raw: unknown = JSON.parse(readFileSync(new URL("../public/cad/r13_roof_glass.json", import.meta.url), "utf8"));
  const piece = decodeCadPiece(parseCadPieceFile(raw, "roof_front"), "roof_front");
  assert.equal(piece.positions.length, piece.triangles * 9);
  assert.equal(piece.triangleColors.length, piece.triangles * 3);
  let maxX = -Infinity;
  let minX = Infinity;
  for (let i = 0; i < piece.positions.length; i += 3) {
    const x = piece.positions[i] ?? 0;
    maxX = Math.max(maxX, x);
    minX = Math.min(minX, x);
  }
  assert.ok(minX >= 0 && maxX <= 600.5, `x range ${minX}..${maxX} should fit the 600 mm footprint`);
});

test("rejects malformed files", () => {
  assert.throws(() => parseCadPieceFile(null, "x"));
  assert.throws(() => parseCadPieceFile({ unit_mm: 0.1, triangles: -1, pos: "", col: "" }, "x"));
  const mismatched = parseCadPieceFile({ unit_mm: 0.1, triangles: 2, pos: "AAAA", col: "AAAA" }, "x");
  assert.throws(() => decodeCadPiece(mismatched, "x"), /size mismatch/);
});
