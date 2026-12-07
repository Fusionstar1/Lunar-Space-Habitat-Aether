import type { Metadata } from "next";
import { DataTable } from "@/components/DataTable";
import { PageIntro } from "@/components/PageIntro";
import { StatusLabel } from "@/components/StatusLabel";
import { LESSONS, TIMELINE, WORK_SPLIT } from "@/content/timeline";

export const metadata: Metadata = { title: "Timeline" };

export default function TimelinePage() {
  return (
    <>
      <PageIntro title="Timeline">
        <p>We ran an accelerated schedule through the fall so the rest of the year can go into version 2 of the model, the electronics and the AI agent.</p>
      </PageIntro>

      <DataTable caption="Project timeline" columns={["When", "What", "Status"]} rows={TIMELINE.map((t) => [t.when, t.what, <StatusLabel key="s" status={t.status} />])} />

      <h2>How the work is split</h2>
      <ul>
        {WORK_SPLIT.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h2>What we have learned so far</h2>
      <ul>
        {LESSONS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}
