import Link from "next/link";
import { HomeHero } from "@/components/HomeHero";
import { GlowCard, Stagger, StaggerItem } from "@/components/motion";

const NOW: readonly { title: string; text: string; href: string; link: string }[] = [
  { title: "Version 2 of the habitat", text: "After our Preliminary Design Review we reworked the whole design: a bigger 1:20 model, furnished rooms, a gym, a working greenhouse around the top floor and a crown roof.", href: "/habitat", link: "Explore the model" },
  { title: "Our own AI agent", text: "We decided to build an agent that learns as the astronauts use the habitat, so it becomes unique to that crew.", href: "/ai", link: "Watch the walkthrough" },
  { title: "Sound in every room", text: "Machine noise tuned into calming hums by day and sleep sounds at night, adjustable by hand.", href: "/ai", link: "Read about the soundscape" },
  { title: "Electronics", text: "An ESP32 with a light loop, a mist maker and sensors placed in the rooms they belong to.", href: "/electronics", link: "See the parts" },
];

export default function HomePage() {
  return (
    <>
      <HomeHero />

      <h2>The problem</h2>
      <p>
        Long missions on the Moon mean months of isolation, confinement, broken sleep cycles and constant machinery noise. All of that wears on a crew’s mental health and, over time, on mission performance. Today’s habitat designs keep astronauts physically safe, but they do not notice when someone is struggling.
      </p>

      <h2>Our idea</h2>
      <p>
        Make the habitat itself part of the support system. Aether senses three things: what crew members say at a daily check-in, their body signals, and the cabin around them. It learns each person’s own normal, and responds with light, air and sound. Anyone can override it by hand, and it learns from that too.
      </p>
      <p>
        The AI supports the crew. It never makes a medical decision on its own, because it can be wrong and it only sees patterns, not causes. Medical decisions stay with the crew and the doctors at mission control. <Link href="/ai">Why the agent does not diagnose</Link>
      </p>

      <h2>Where we are now</h2>
      <Stagger className="cards">
        {NOW.map((item) => (
          <StaggerItem key={item.title}>
            <GlowCard className="card">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <Link href={item.href}>{item.link}</Link>
            </GlowCard>
          </StaggerItem>
        ))}
      </Stagger>
    </>
  );
}
