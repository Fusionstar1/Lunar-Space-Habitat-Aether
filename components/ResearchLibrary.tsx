"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { RESEARCH_GROUPS, VERSION_ONE_NOTE, type ResearchDoc } from "@/content/research";
import pageData from "@/content/researchPages.json";
import { Reveal } from "./motion";

/**
 * The research documents on the Problem & Research page: every document as a card, grouped by step,
 * with the reflection for that step under it. Opening a card shows the real document, page by page,
 * in a window you scroll through. Pages are pictures (made by tools/research_build.py), so they look
 * the same on every phone and browser, and are only loaded when a document is opened.
 */

interface PageEntry {
  pages: number[][]; // [width, height] of each page picture
  download: string;
}
const PAGES: Readonly<Record<string, PageEntry | undefined>> = pageData;

const pagePath = (id: string, index: number) => `/research/${id}/p-${String(index + 1).padStart(2, "0")}.webp`;
const pageCount = (id: string) => PAGES[id]?.pages.length ?? 0;
const pagesLabel = (count: number) => `${count} ${count === 1 ? "page" : "pages"}`;

function DocCard({ doc, onOpen }: { doc: ResearchDoc; onOpen: (doc: ResearchDoc) => void }) {
  return (
    <li className="rs-doc">
      <button type="button" className="rs-open" onClick={() => onOpen(doc)} aria-haspopup="dialog">
        <span className="rs-thumb">
          <Image src={`/research/${doc.id}/thumb.webp`} alt="" fill unoptimized sizes="220px" />
        </span>
        <span className="rs-text">
          <b>{doc.title}</b>
          <span className="micro">
            {doc.author} · {pagesLabel(pageCount(doc.id))}
          </span>
          <span className="rs-about">{doc.about}</span>
          {doc.versionOne ? <span className="rs-era">{VERSION_ONE_NOTE}</span> : null}
          <span className="rs-cta">Open document</span>
        </span>
      </button>
    </li>
  );
}

function Viewer({ doc, onClose }: { doc: ResearchDoc | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // The native dialog gives us the focus trap, Escape to close and the dimmed page behind.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (doc && !dialog.open) {
      dialog.showModal();
      bodyRef.current?.scrollTo({ top: 0 });
    }
    if (!doc && dialog.open) dialog.close();
  }, [doc]);

  const entry = doc ? PAGES[doc.id] : undefined;
  return (
    <dialog
      ref={dialogRef}
      className="rs-viewer"
      aria-label={doc ? `${doc.title}, ${doc.author}` : undefined}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose(); // a click on the dimmed area around the window
      }}
    >
      {doc && entry ? (
        <>
          <header className="rs-bar">
            <div>
              <b>{doc.title}</b>
              <span className="micro">
                {doc.author} · {pagesLabel(entry.pages.length)}
              </span>
            </div>
            <a className="button" href={`/research/files/${entry.download}`} download>
              Download
            </a>
            <button type="button" className="button" onClick={onClose} autoFocus>
              Close
            </button>
          </header>
          <div className="rs-pages" ref={bodyRef} tabIndex={0} aria-label="Document pages">
            {doc.versionOne ? <p className="rs-era">{VERSION_ONE_NOTE}</p> : null}
            {entry.pages.map(([width, height], index) => (
              // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by the build script
              <img key={index} src={pagePath(doc.id, index)} width={width} height={height} alt={`${doc.title}, page ${index + 1} of ${entry.pages.length}`} loading={index < 2 ? "eager" : "lazy"} decoding="async" />
            ))}
          </div>
        </>
      ) : null}
    </dialog>
  );
}

export function ResearchLibrary() {
  const [open, setOpen] = useState<ResearchDoc | null>(null);

  return (
    <section className="rs" aria-label="Research documents">
      <nav className="rs-jump" aria-label="Document groups">
        {RESEARCH_GROUPS.map((group) => (
          <a key={group.id} href={`#docs-${group.id}`}>
            {group.title}
          </a>
        ))}
      </nav>

      {RESEARCH_GROUPS.map((group) => (
        <div key={group.id} className="rs-group" id={`docs-${group.id}`}>
          <h3>{group.title}</h3>
          <p className="rs-intro">{group.intro}</p>
          {group.steps.map((step) => (
            <Reveal key={step.title} className="rs-step">
              {step.title !== group.title ? <h4>{step.title}</h4> : null}
              <ul className="rs-docs">
                {step.docs.map((doc) => (
                  <DocCard key={doc.id} doc={doc} onOpen={setOpen} />
                ))}
              </ul>
              {step.reflections.map((reflection) => (
                <figure key={reflection.by} className="rs-reflection">
                  <figcaption className="micro">Reflection · {reflection.by}</figcaption>
                  <blockquote>{reflection.text}</blockquote>
                </figure>
              ))}
            </Reveal>
          ))}
        </div>
      ))}

      <Viewer doc={open} onClose={() => setOpen(null)} />
    </section>
  );
}
