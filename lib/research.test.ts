import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { RESEARCH_DOCS, RESEARCH_GROUPS } from "../content/research.ts";

// Intent: every document on the research page can really be opened, page by page, and downloaded;
// nothing is listed without its files, and no files sit in the site without being listed.

interface PageEntry {
  pages: [number, number][];
  download: string;
}
const manifest = JSON.parse(readFileSync(new URL("../content/researchPages.json", import.meta.url), "utf8")) as Record<string, PageEntry>;
const file = (path: string) => new URL(`../public/research/${path}`, import.meta.url);

test("document ids are unique and match the page manifest both ways", () => {
  const ids = RESEARCH_DOCS.map((doc) => doc.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...ids].sort(), Object.keys(manifest).sort());
});

test("every page picture, card picture and download exists", () => {
  for (const doc of RESEARCH_DOCS) {
    const entry = manifest[doc.id];
    assert.ok(entry && entry.pages.length > 0, doc.id);
    assert.ok(existsSync(file(`${doc.id}/thumb.webp`)), `${doc.id} thumb`);
    assert.ok(existsSync(file(`files/${entry.download}`)), `${doc.id} download`);
    entry.pages.forEach(([width, height], index) => {
      assert.ok(width > 0 && height > 0, `${doc.id} page ${index + 1} shape`);
      assert.ok(existsSync(file(`${doc.id}/p-${String(index + 1).padStart(2, "0")}.webp`)), `${doc.id} page ${index + 1}`);
    });
  }
});

test("every step has a title and at least one document, and reflections are not empty", () => {
  for (const group of RESEARCH_GROUPS) {
    assert.ok(group.steps.length > 0, group.id);
    for (const step of group.steps) {
      assert.ok(step.title.length > 0 && step.docs.length > 0, `${group.id}: ${step.title}`);
      for (const reflection of step.reflections) assert.ok(reflection.text.trim().length > 40, `${step.title} reflection by ${reflection.by}`);
    }
  }
});

test("documents whose pages were cleaned before publishing are downloaded as the cleaned copy", () => {
  // the mentors page has contact details covered; the logo page has a Drive link cropped off
  assert.equal(manifest["mentors"]?.download, "mentors.pdf");
  assert.equal(manifest["logo"]?.download, "logo.pdf");
});
