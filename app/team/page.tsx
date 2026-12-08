import type { Metadata } from "next";
import Image from "next/image";
import { GlowCard, Stagger, StaggerItem } from "@/components/motion";
import { PageIntro } from "@/components/PageIntro";
import { SITE, TEAM } from "@/content/site";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return (
    <>
      <PageIntro title="The team" accent="team" path="/team" scene="team">
        <p>
          We are students at the {SITE.school}, competing in the NASA HUNCH {SITE.tracks}.
        </p>
      </PageIntro>

      <Stagger className="crew">
        {TEAM.map((member) => (
          <StaggerItem key={member.email}>
            <GlowCard className="crew-card">
              <span className="crew-sigil" aria-hidden="true">
                {member.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </span>
              <span>
                <span className="name">{member.name}</span>
                <span className="crew-role">Aether crew</span>
                <span className="muted">{member.email}</span>
              </span>
            </GlowCard>
          </StaggerItem>
        ))}
        <StaggerItem>
          <GlowCard className="crew-card">
            <span className="crew-sigil crew-sigil-guide" aria-hidden="true">
              ✦
            </span>
            <span>
              <span className="name">{SITE.instructor}</span>
              <span className="crew-role">Instructor</span>
              <span className="muted">
                {SITE.school}, {SITE.schoolCity}
              </span>
            </span>
          </GlowCard>
        </StaggerItem>
      </Stagger>

      <h2>Contact</h2>
      <p>Questions about the project, the model or the software? Email either of us at the addresses above.</p>
      <p>Our engineering notebook, trifold board, presentations, CAD drawing sheets and concept video are available on request.</p>

      <div className="partner-row">
        <a href="https://nasahunch.com">
          <Image src="/assets/nasa-hunch.png" alt="NASA HUNCH" width={96} height={54} style={{ height: 54, width: "auto" }} />
        </a>
        <Image src="/assets/frisco-cte.png" alt="Frisco ISD Career and Technical Education Center" width={120} height={54} style={{ height: 54, width: "auto" }} />
      </div>
    </>
  );
}
