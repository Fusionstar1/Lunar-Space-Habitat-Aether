"use client";

import { useState } from "react";
import { OVERALL_REFLECTION, RESEARCH_GROUPS, VERSION_ONE_NOTE, type Reflection, type ResearchDoc } from "@/content/research";
import pageData from "@/content/researchPages.json";
import { Reveal } from "./motion";

/**
 * The research documents on the Problem & Research page: every document as a card, grouped by step,
 * with each person's reflection on that step under it.
 * Clicking a card opens the real PDF in a new browser tab, where the browser's own PDF reader handles
 * scrolling, zooming and saving. The PDFs are in public/research/files (made by tools/research_build.py).
 */

const PAGES: Readonly<Record<string, { pages: number } | undefined>> = pageData;

const pdfPath = (id: string) => `/research/files/${id}.pdf`;
const pagesLabel = (id: string) => {
  const count = PAGES[id]?.pages ?? 0;
  return `${count} ${count === 1 ? "page" : "pages"}`;
};

function DocCard({ doc }: { doc: ResearchDoc }) {
  // if the card picture is missing on the server, show a plain page instead of a broken-image mark
  const [pictureOk, setPictureOk] = useState(true);
  return (
    <li className="rs-doc">
      <a className="rs-open" href={pdfPath(doc.id)} target="_blank" rel="noopener" aria-label={`${doc.title}, ${doc.author}. Opens the PDF in a new tab.`}>
        <span className="rs-thumb">
          {pictureOk ? (
            // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by the build script
            <img src={`/research/thumbs/${doc.id}.webp`} alt="" loading="lazy" decoding="async" onError={() => setPictureOk(false)} />
          ) : (
            <span className="rs-thumb-plain">PDF</span>
          )}
        </span>
        <span className="rs-text">
          <b>{doc.title}</b>
          <span className="micro">
            {doc.author} · {pagesLabel(doc.id)}
          </span>
          <span className="rs-about">{doc.about}</span>
          {doc.versionOne ? <span className="rs-era">{VERSION_ONE_NOTE}</span> : null}
          <span className="rs-cta">Open PDF</span>
        </span>
      </a>
    </li>
  );
}

/** One person's reflection. A long one shows its first paragraph, with the rest one click away. */
function ReflectionBlock({ reflection, label }: { reflection: Reflection; label?: string }) {
  const [first, ...rest] = reflection.paragraphs;
  return (
    <figure className="rs-reflection">
      <figcaption className="micro">
        {label ?? "Reflection"} · {reflection.by}
      </figcaption>
      <blockquote>
        <p>{first}</p>
        {rest.length > 0 ? (
          <details>
            <summary>Read the rest</summary>
            {rest.map((text) => (
              <p key={text.slice(0, 32)}>{text}</p>
            ))}
          </details>
        ) : null}
      </blockquote>
    </figure>
  );
}

export function ResearchLibrary() {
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
                  <DocCard key={doc.id} doc={doc} />
                ))}
              </ul>
              {step.reflections.map((reflection) => (
                <ReflectionBlock key={reflection.by} reflection={reflection} />
              ))}
            </Reveal>
          ))}
        </div>
      ))}

      <div className="rs-group">
        <h3>Looking back</h3>
        <div className="rs-step">
          <ReflectionBlock reflection={OVERALL_REFLECTION} label="Overall reflection" />
        </div>
      </div>
    </section>
  );
}
