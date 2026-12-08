import Link from "next/link";
import { DestinationMap } from "@/components/DestinationMap";

export default function HomePage() {
  return (
    <>
      <DestinationMap />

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

    </>
  );
}
