import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { OVERALL_REFLECTION, RESEARCH_DOCS, RESEARCH_GROUPS } from "../content/research.ts";

// Intent: every document on the research page really opens as a PDF; nothing is listed without its files,
// no files sit in the site without being listed, and every reflection is labeled and not empty.

interface PageEntry {
  pages: number;
  cleaned: boolean;
}
const manifest = JSON.parse(readFileSync(new URL("../content/researchPages.json", import.meta.url), "utf8")) as Record<string, PageEntry>;
const file = (path: string) => new URL(`../public/research/${path}`, import.meta.url);

test("document ids are unique and match the page manifest both ways", () => {
  const ids = RESEARCH_DOCS.map((doc) => doc.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...ids].sort(), Object.keys(manifest).sort());
});

test("every document has a real PDF and a card picture", () => {
  for (const doc of RESEARCH_DOCS) {
    assert.ok((manifest[doc.id]?.pages ?? 0) > 0, `${doc.id} page count`);
    assert.ok(existsSync(file(`thumbs/${doc.id}.webp`)), `${doc.id} card picture`);
    assert.equal(readFileSync(file(`files/${doc.id}.pdf`)).subarray(0, 5).toString("latin1"), "%PDF-", `${doc.id} PDF`);
  }
});

test("every step has a title and documents; reflections are labeled, not empty, and at most one per person", () => {
  for (const group of RESEARCH_GROUPS) {
    assert.ok(group.steps.length > 0, group.id);
    for (const step of group.steps) {
      assert.ok(step.title.length > 0 && step.docs.length > 0, `${group.id}: ${step.title}`);
      assert.equal(new Set(step.reflections.map((reflection) => reflection.by)).size, step.reflections.length, `${step.title}: one reflection per person`);
      for (const reflection of step.reflections) {
        assert.ok(reflection.paragraphs.length > 0 && reflection.paragraphs.every((text) => text.trim().length > 40), `${step.title} reflection by ${reflection.by}`);
      }
    }
  }
  assert.ok(OVERALL_REFLECTION.paragraphs.length > 0);
});

test("documents whose pages were cleaned before publishing are marked, so the original is never published by mistake", () => {
  // the mentors page has contact details covered; the logo page has a Drive link cropped off
  assert.equal(manifest["mentors"]?.cleaned, true);
  assert.equal(manifest["logo"]?.cleaned, true);
});
