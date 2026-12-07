import Link from "next/link";
import { Ticket } from "@/components/Ticket";
import { GlowCard, Stagger, StaggerItem } from "@/components/motion";

const NOW: readonly { stop: string; title: string; text: string; href: string; link: string }[] = [
  { stop: "Stop 1 · Habitat", title: "Version 2 of the habitat", text: "After our Preliminary Design Review we reworked the whole design: a bigger 1:20 model, furnished rooms, a gym, a working greenhouse around the top floor and a crown roof.", href: "/habitat", link: "Explore the model" },
  { stop: "Stop 2 · AI & Sound", title: "Our own AI agent", text: "We decided to build an agent that learns as the astronauts use the habitat, so it becomes unique to that crew.", href: "/ai", link: "Watch the walkthrough" },
  { stop: "Stop 3 · AI & Sound", title: "Sound in every room", text: "Machine noise tuned into calming hums by day and sleep sounds at night, adjustable by hand.", href: "/ai", link: "Read about the soundscape" },
  { stop: "Stop 4 · Electronics", title: "Electronics", text: "An ESP32 with a light loop, a mist maker and sensors placed in the rooms they belong to.", href: "/electronics", link: "See the parts" },
];

export default function HomePage() {
  return (
    <>
      <Ticket />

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
      <Stagger className="cards">
        {NOW.map((item) => (
          <StaggerItem key={item.title}>
            <GlowCard className="card stop-card">
              <span className="stop-mark">{item.stop}</span>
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
