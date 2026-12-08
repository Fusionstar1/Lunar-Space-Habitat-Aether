import type { Metadata } from "next";
import { AgentRun } from "@/components/AgentRun";
import { CrewScan, CrewScanNotes } from "@/components/CrewScan";
import { DataTable } from "@/components/DataTable";
import { PageIntro } from "@/components/PageIntro";
import { StatusLabel } from "@/components/StatusLabel";
import { AGENT_PARTS, BUILD_ORDER, FEATURE_IMPORTANCE, HABITAT_SYSTEMS, ITERATIONS, MODEL_RESULTS, SOUND_POINTS, WHO_DECIDES, WHY_NO_DIAGNOSIS } from "@/content/ai";

export const metadata: Metadata = { title: "AI & Sound" };

export default function AiPage() {
  return (
    <>
      <PageIntro title="AI & sound" accent="sound" path="/ai" scene="ai">
        <p>
          We are building our own AI agent for the habitat. It learns as the astronauts use the house, so over time it becomes unique to that crew. The walkthrough below shows how it is meant to run, room by room. This is the plan; the agent is not built yet.
        </p>
      </PageIntro>

      <AgentRun />

      <h2>The loop</h2>
      <ol>
        <li>
          <strong>Sense.</strong> The daily check-in, body signals and the cabin (temperature, humidity, later CO₂ and light).
        </li>
        <li>
          <strong>Understand.</strong> Compare what it sees with each person’s own normal.
        </li>
        <li>
          <strong>Respond.</strong> Change the light, air or sound in the room that person is in.
        </li>
        <li>
          <strong>Learn.</strong> If the astronaut changes it back by hand, remember that for next time.
        </li>
      </ol>

      <h2>Camera check-in</h2>
      <p>
        An idea we are exploring: small cameras in the shared rooms that read a few signals from a crew member’s face, as a fourth sense next to the check-in, body signals and the cabin. Pick a crew member to see what one camera would read and how the habitat would respond.
      </p>
      <CrewScan />
      <CrewScanNotes />
      <p className="note">This is an idea, not part of the build. No camera is in our electronics plan yet, the numbers in the demo are made up, and we have not tested any of it. Reading feelings from faces is disputed science, which is why the demo reports tiredness signs and change from normal instead of emotions.</p>

      <h2>Why the agent does not diagnose</h2>
      <p>We say this often, so here is the reason. Watching for change is a job a habitat can do well. Deciding what that change means for someone’s health is not.</p>
      <DataTable caption="Why the agent does not diagnose" columns={["Reason", "What we mean"]} rows={WHY_NO_DIAGNOSIS.map((item) => [<strong key="t">{item.title}</strong>, item.text])} />
      <h3>Who decides what</h3>
      <ol className="decide">
        {WHO_DECIDES.map((step) => (
          <li key={step.who}>
            <b>{step.who}</b>
            <span>{step.does}</span>
          </li>
        ))}
      </ol>
      <p className="note">This is our plan for the balance between monitoring and medical care. It follows how crews are looked after today, where doctors on the ground lead medical care. We have not reviewed it with a flight surgeon.</p>

      <h2>How the agent is put together</h2>
      <p>The model decides, code checks the decision, and the ESP32 acts.</p>
      <DataTable caption="Parts of the agent" columns={["Part", "What it does"]} rows={AGENT_PARTS.map((p) => [<strong key="p">{p.part}</strong>, p.job])} />
      <h3>Build order</h3>
      <ol>
        {BUILD_ORDER.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      <h2>Iterations</h2>
      <DataTable
        caption="AI iterations"
        columns={["", "Approach", "Status", "Notes"]}
        rows={ITERATIONS.map((i) => [i.step, i.name, <StatusLabel key="s" status={i.status} />, i.note])}
      />

      <h2>What the habitat systems do</h2>
      <DataTable caption="Habitat systems" columns={["System", "How it works"]} rows={HABITAT_SYSTEMS.map((s) => [<strong key="n">{s.name}</strong>, s.text])} />
      <p className="note">These are planned behaviors. We have not calculated air flow or oxygen numbers.</p>

      <h2>Sound in every room</h2>
      <ul>
        {SOUND_POINTS.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>

      <h2>Our first model, and what it taught us</h2>
      <p>Before the agent, we compared three classifiers on the same simulated dataset. They label the crew state as Neutral, Suspected Illness or Underlying Issue.</p>
      <DataTable
        caption="Classifier results"
        columns={["Model", "Accuracy", "F1", "Precision", "Recall", "Accuracy with biased check-in"]}
        rows={MODEL_RESULTS.map((m) => [m.model, m.accuracy, m.f1, m.precision, m.recall, m.biased])}
      />
      <p>
        More than half of the signal came from the check-in sentiment. When we biased that score by +0.3, every model dropped to about chance. A system that only listens to what people say is easy to throw off, which is why Aether also uses body signals and the cabin, and why it learns each person’s own baseline.
      </p>
      <DataTable caption="Feature importance" columns={["What the model relied on", "Share"]} rows={FEATURE_IMPORTANCE.map((f) => [f.feature, f.share])} />
      <p className="note">These are our own experiments on simulated data. The result supports the approach; it does not prove it.</p>

      <h2>Privacy and limits</h2>
      <p>
        Everything runs on board, on a laptop with no internet. Each astronaut’s profile stays on that laptop. A crew member can choose to share a summary with the medical team on the ground; nothing is sent on its own. The agent monitors and supports; it does not diagnose anyone, and the crew can always override it.
      </p>
    </>
  );
}
