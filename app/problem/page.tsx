import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { ResearchLibrary } from "@/components/ResearchLibrary";
import { RESEARCH_DOCS } from "@/content/research";
import { CHALLENGE_ASKS, REQUIREMENTS } from "@/content/problem";

export const metadata: Metadata = { title: "Problem & Research" };

export default function ProblemPage() {
  return (
    <>
      <PageIntro title="Problem & research" accent="research" path="/problem" scene="problem">
        <p>The problem statement, the requirements we are designing to, and every research document from our engineering notebook, with our reflections on each step.</p>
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

      <h2>Our research documents</h2>
      <p>
        These are the actual documents from our engineering notebook, all {RESEARCH_DOCS.length} of them, in the order we worked through them. Click any one to open the PDF. Under each step’s documents are our reflections on that step, each in our own words.
      </p>
      <ResearchLibrary />
    </>
  );
}
