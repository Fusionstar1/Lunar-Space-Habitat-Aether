import type { Metadata } from "next";
import Link from "next/link";
import { GlowCard, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { PageIntro } from "@/components/PageIntro";
import { MORE_PEEKS, WEARABLE_LOOP, WEARABLE_RULES, WEARABLE_SIGNALS } from "@/content/comingSoon";

export const metadata: Metadata = { title: "Coming soon" };

/** A drawn sketch of the band, not a product photo: we have not chosen a device. */
function BandSketch() {
  return (
    <svg className="cs-band" viewBox="0 0 320 320" role="img" aria-label="Sketch of a wrist band with a pulse line on its screen and signals travelling out to the habitat">
      <circle className="cs-ring" cx="160" cy="160" r="150" />
      <circle className="cs-ring is-dotted" cx="160" cy="160" r="124" />
      <path className="cs-strap" d="M118 20h84l10 72H108zM108 228h104l-10 72h-84z" />
      <rect className="cs-case" x="92" y="86" width="136" height="148" rx="34" />
      <rect className="cs-screen" x="106" y="100" width="108" height="120" rx="24" />
      <path className="cs-pulse" pathLength="1" d="M114 164h22l8-22 12 46 12-62 10 54 8-16h20" />
      <text className="cs-label" x="160" y="204" textAnchor="middle">
        YOUR USUAL
      </text>
      <circle className="cs-dot" cx="160" cy="10" r="4" />
      <circle className="cs-dot" cx="310" cy="160" r="4" />
      <circle className="cs-dot" cx="10" cy="160" r="4" />
    </svg>
  );
}

export default function ComingSoonPage() {
  return (
    <>
      <PageIntro title="Coming soon" accent="soon" path="/coming-soon" scene="home">
        <p>Sneak peeks of what we plan to add to Aether next. None of this is built yet, so these are previews, not results.</p>
      </PageIntro>

      <section className="cs-feature" aria-labelledby="wearable">
        <Reveal className="cs-art">
          <BandSketch />
          <span className="cs-stamp">Sneak peek · not built</span>
        </Reveal>
        <div>
          <span className="micro cs-eyebrow">Coming soon</span>
          <h2 id="wearable">Wearable technology</h2>
          <p className="cs-lead">A band or ring that each astronaut wears, so the habitat can notice how they are doing without anyone having to stop and report it.</p>
          <p>Today the agent learns about the crew from a daily check-in and from the rooms themselves. A wearable would add the body’s own signals, all day and all night.</p>
          <ul className="cs-signals">
            {WEARABLE_SIGNALS.map((signal) => (
              <li key={signal.name}>
                <b>{signal.name}</b>
                <span>{signal.why}</span>
              </li>
            ))}
          </ul>
          <p className="note">We have not chosen or bought a device. The products and patents we studied are on the <Link href="/problem">Problem &amp; Research</Link> page.</p>
        </div>
      </section>

      <h2>How it pairs with the AI</h2>
      <p>The wearable would not be a separate gadget with its own app. It would be one more sense for the agent that already runs the habitat.</p>
      <Stagger as="ol" className="cs-loop">
        {WEARABLE_LOOP.map((item, index) => (
          <StaggerItem as="li" key={item.step}>
            <span className="tick">{String(index + 1).padStart(2, "0")}</span>
            <b>{item.step}</b>
            <span>{item.text}</span>
          </StaggerItem>
        ))}
      </Stagger>
      <ul className="cs-rules">
        {WEARABLE_RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      <p>
        <Link href="/ai">How the agent works today</Link>
      </p>

      <h2>More on the way</h2>
      <Stagger className="cards">
        {MORE_PEEKS.map((peek) => (
          <StaggerItem key={peek.title}>
            <GlowCard className="card cs-peek">
              <span className="micro cs-stage">{peek.stage}</span>
              <h3>{peek.title}</h3>
              <p>{peek.teaser}</p>
            </GlowCard>
          </StaggerItem>
        ))}
      </Stagger>
      <p className="note">Dates for the build are on the <Link href="/timeline">Timeline</Link> page.</p>
    </>
  );
}
