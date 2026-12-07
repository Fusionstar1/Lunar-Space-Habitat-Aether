import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/content/site";

const QUICK_FACTS: readonly { label: string; value: string }[] = [
  { label: "Crew", value: "2–4, for 30 days to 2 months at a time" },
  { label: "Between crews", value: "Runs unattended for 6–24 months" },
  { label: "Location concept", value: "Lunar south pole, near Shackleton Crater" },
  { label: "Model", value: "1:20 on a 2 ft × 2 ft board" },
  { label: "Floors", value: "Rigid work floor below, inflatable quiet floor above" },
  { label: "Greenhouse", value: "About 33 m², wrapped around the upper floor" },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div>
          <h1>AETHER</h1>
          <p className="tag">{SITE.tagline}</p>
          <p className="muted">
            Aether is our {SITE.program} project. It is a two-floor habitat for the Moon with an AI agent that learns how each astronaut is doing and adjusts the light, air and sound to help. We are designing the habitat, writing the software and building a 1:20 model with working electronics.
          </p>
          <div className="actions">
            <Link className="button primary" href="/habitat">
              See the habitat
            </Link>
            <Link className="button" href="/ai">
              How the AI works
            </Link>
          </div>
          <div className="partner-row">
            <Image src="/assets/nasa-hunch.png" alt="NASA HUNCH" width={96} height={54} style={{ height: 46, width: "auto" }} />
            <Image src="/assets/frisco-cte.png" alt="Frisco ISD Career and Technical Education Center" width={120} height={54} style={{ height: 46, width: "auto" }} />
            <span>{SITE.tracks}</span>
          </div>
        </div>
        <Image className="hero-logo" src="/assets/aether-logo-640.png" alt="Aether mission patch: a white A over a domed lunar habitat with Earth rising" width={640} height={640} priority />
      </section>

      <h2>The problem</h2>
      <p>
        Long missions on the Moon mean months of isolation, confinement, broken sleep cycles and constant machinery noise. All of that wears on a crew’s mental health and, over time, on mission performance. Today’s habitat designs keep astronauts physically safe, but they do not notice when someone is struggling.
      </p>

      <h2>Our idea</h2>
      <p>
        Make the habitat itself part of the support system. Aether senses three things: what crew members say at a daily check-in, their body signals, and the cabin around them. It learns each person’s own normal, and responds with light, air and sound. Anyone can override it by hand, and it learns from that too.
      </p>
      <p>The AI supports the crew. It never makes a medical decision on its own.</p>

      <h2>Where we are now</h2>
      <ul>
        <li>
          <strong>Version 2 of the habitat.</strong> After our Preliminary Design Review we reworked the whole design: a bigger 1:20 model, furnished rooms, a working greenhouse around the top floor and a crown roof. <Link href="/habitat">See the habitat.</Link>
        </li>
        <li>
          <strong>Our own AI agent.</strong> We decided to build an agent that learns as the astronauts use the habitat, so it becomes unique to that crew. <Link href="/ai">See the plan.</Link>
        </li>
        <li>
          <strong>Sound in every room.</strong> Machine noise tuned into calming hums by day and sleep sounds at night. <Link href="/ai">Read about the soundscape.</Link>
        </li>
        <li>
          <strong>Electronics.</strong> An ESP32 with a light loop, a mist maker and sensors placed in the rooms they belong to. <Link href="/electronics">See the parts.</Link>
        </li>
      </ul>

      <h2>Quick facts</h2>
      <dl className="facts">
        {QUICK_FACTS.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
