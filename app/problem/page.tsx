import type { Metadata } from "next";
import { DataTable } from "@/components/DataTable";
import { PageIntro } from "@/components/PageIntro";
import { ResearchLibrary } from "@/components/ResearchLibrary";
import { RESEARCH_DOCS } from "@/content/research";
import { ARTICLES, CHALLENGE_ASKS, CONCEPTS, OTHER_PATENTS_REVIEWED, OTHER_PRODUCTS_REVIEWED, PATENTS, PRIOR_SOLUTIONS, REQUIREMENTS } from "@/content/problem";

export const metadata: Metadata = { title: "Problem & Research" };

export default function ProblemPage() {
  return (
    <>
      <PageIntro title="Problem & research" accent="research" path="/problem" scene="problem">
        <p>The problem statement, the requirements we are designing to, how we chose our approach, what already exists, and the patents and articles we read.</p>
      </PageIntro>

      <h2>Problem statement</h2>
      <p>
        Long-duration lunar missions expose astronauts to isolation, confinement, circadian disruption and environmental stressors that degrade psychological health and mission performance. Current habitat designs protect the crew physically but do not sense, predict or respond to how the crew is doing.
      </p>

      <h2>What the challenge asks for</h2>
      <ul>
        {CHALLENGE_ASKS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h2>Requirements and constraints</h2>
      <ul>
        {REQUIREMENTS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h2>How we chose our approach</h2>
      <p>We scored five concepts on build time, a live loop, board fit, crew sensing, cost and visibility, 5 points each.</p>
      <DataTable
        caption="Design solution matrix totals"
        columns={["Concept", "What it is", "Total / 30"]}
        rows={CONCEPTS.map((concept) => [concept.id, concept.chosen ? <strong key="n">{concept.name} (chosen)</strong> : concept.name, concept.total])}
      />

      <h2>Previous solutions</h2>
      <DataTable caption="Previous solutions" columns={["Solution", "Type", "What it is missing"]} rows={PRIOR_SOLUTIONS.map((s) => [s.name, s.kind, s.missing])} />
      <p className="muted small">We also reviewed: {OTHER_PRODUCTS_REVIEWED.join(", ")}.</p>

      <h2>Patents we reviewed</h2>
      <DataTable caption="Patents reviewed" columns={["Patent", "Title", "Assignee"]} rows={PATENTS.map((p) => [p.number, p.title, p.assignee])} />
      <p className="muted small">Also reviewed: {OTHER_PATENTS_REVIEWED.join("; ")}.</p>
      <p>
        Each of these solves one piece: the structure, a lighting schedule, or stress detection from a wearable. None of them connects a measured crew state back to the habitat. That connection is what Aether adds.
      </p>

      <h2>Articles</h2>
      <ul>
        {ARTICLES.map((article) => (
          <li key={article}>{article}</li>
        ))}
      </ul>

      <h2>Our research documents</h2>
      <p>
        These are the actual documents from our engineering notebook, all {RESEARCH_DOCS.length} of them, in the order we worked through them. Open any one to read it page by page, or download it. Where we wrote a reflection on a step, it is under that step’s documents.
      </p>
      <ResearchLibrary />
    </>
  );
}
