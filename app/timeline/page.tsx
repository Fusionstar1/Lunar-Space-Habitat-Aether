import type { Metadata } from "next";
import { GlowCard, Stagger, StaggerItem } from "@/components/motion";
import { PageIntro } from "@/components/PageIntro";
import { QuestTimeline } from "@/components/QuestTimeline";
import { LESSONS, TIMELINE, WORK_SPLIT } from "@/content/timeline";

export const metadata: Metadata = { title: "Timeline" };

export default function TimelinePage() {
  return (
    <>
      <PageIntro title="Timeline" path="/timeline" scene="timeline">
        <p>We ran an accelerated schedule through the fall so the rest of the year can go into version 2 of the model, the electronics and the AI agent.</p>
      </PageIntro>

      <QuestTimeline rows={TIMELINE} />

      <h2>How the work is split</h2>
      <ul>
        {WORK_SPLIT.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h2>What we have learned so far</h2>
      <Stagger className="cards">
        {LESSONS.map((item, index) => (
          <StaggerItem key={item}>
            <GlowCard className="card lesson">
              <span className="lesson-mark">Lesson {index + 1}</span>
              <p>{item}</p>
            </GlowCard>
          </StaggerItem>
        ))}
      </Stagger>
    </>
  );
}
