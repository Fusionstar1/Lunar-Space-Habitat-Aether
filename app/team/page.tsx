import type { Metadata } from "next";
import Image from "next/image";
import { PageIntro } from "@/components/PageIntro";
import { SITE, TEAM } from "@/content/site";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return (
    <>
      <PageIntro title="Team">
        <p>
          We are students at the {SITE.school}, competing in the NASA HUNCH {SITE.tracks}.
        </p>
      </PageIntro>

      <ul className="people">
        {TEAM.map((member) => (
          <li key={member.email}>
            <span className="name">{member.name}</span>
            <span className="muted">{member.email}</span>
          </li>
        ))}
      </ul>
      <p>
        Instructor: {SITE.instructor}
        <br />
        School: {SITE.school}, {SITE.schoolCity}
      </p>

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
