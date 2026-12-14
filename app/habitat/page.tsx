import type { Metadata } from "next";
import Image from "next/image";
import { DataTable } from "@/components/DataTable";
import { HabitatViews } from "@/components/HabitatViews";
import { GlowCard, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { PageIntro } from "@/components/PageIntro";
import { StatusLabel } from "@/components/StatusLabel";
import { FLOOR1_ROOMS, FLOOR2_ROOMS, GREENHOUSE_ZONES, MODEL_FACTS, OPEN_ITEMS, REVISION_LOG, V2_FEATURES, VERSION_HISTORY } from "@/content/habitat";

export const metadata: Metadata = { title: "Habitat" };

export default function HabitatPage() {
  return (
    <>
      <PageIntro title="The habitat" accent="habitat" path="/habitat" scene="habitat">
        <p>
          Version 2 of Aether is a two-floor home on the Moon. The lower floor is a rigid module that arrives pre-built: it is the work floor, with the kitchen, storage and life support. The upper floor is an inflatable: it is quiet-only, with the crew quarters and a lounge, and a working greenhouse wraps around it behind full-height glazing, under a stepped roof with a skylight.
        </p>
      </PageIntro>

      <HabitatViews />

      <h2>What changed since our design review</h2>
      <DataTable caption="Revision log, version 1 to version 2" columns={["", "Version 1", "Version 2"]} rows={REVISION_LOG.map((r) => [<strong key="t">{r.topic}</strong>, r.before, r.after])} />

      <h2>Floor plans</h2>
      <Reveal className="plans">
        <figure>
          <Image src="/assets/floor1_plan.jpg" alt="Top view of floor 1: airlock, wash, stair and lockers, utility and workshop along the back; gym, galley with dining table, and the open lab and workshop across the front" width={1200} height={927} />
          <figcaption>Floor 1, the work floor (12 × 9 m), from the CAD model.</figcaption>
        </figure>
        <figure>
          <Image src="/assets/floor2_plan.jpg" alt="Top view of floor 2: four crew rooms in the corners, bathroom and stair at the back, lounge in the middle, greenhouse around the outside" width={1200} height={927} />
          <figcaption>Floor 2, the quiet floor (10 × 7 m), with the glazed greenhouse around it.</figcaption>
        </figure>
      </Reveal>

      <h3>Floor 1: work floor</h3>
      <p>Service rooms run along the back wall. Living and work rooms run across the front. One hall links every room, so nothing is a dead-end box.</p>
      <DataTable caption="Floor 1 rooms" columns={["Room", "Area", "What it is for"]} rows={FLOOR1_ROOMS.map((r) => [r.name, r.area, r.purpose])} />
      <h3>Floor 2: quiet floor</h3>
      <DataTable caption="Floor 2 rooms" columns={["Room", "Area", "What it is for"]} rows={FLOOR2_ROOMS.map((r) => [r.name, r.area, r.purpose])} />

      <h2>Greenhouse</h2>
      <p>
        The greenhouse uses the roof ledge of floor 1 around the upper floor, about 33 m². It is where the astronauts grow their own things, including food and experiments, and a place to get away. Plants move from the seedling racks to the beds and towers, then to harvest and the galley.
      </p>
      <DataTable caption="Greenhouse zones" columns={["Zone", "What grows there"]} rows={GREENHOUSE_ZONES.map((z) => [z.zone, z.what])} />
      <p className="note">Crop choices are examples. We have not calculated food yield or oxygen output.</p>

      <h2>Roof, night shell and how we show it</h2>
      <Stagger className="cards">
        {V2_FEATURES.map((feature) => (
          <StaggerItem key={feature.name}>
            <GlowCard className="card">
              <h3>{feature.name}</h3>
              <StatusLabel status={feature.status} />
              <p>{feature.text}</p>
            </GlowCard>
          </StaggerItem>
        ))}
      </Stagger>

      <h2>The scale model</h2>
      <Stagger as="dl" className="facts">
        {MODEL_FACTS.map((fact) => (
          <StaggerItem key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </StaggerItem>
        ))}
      </Stagger>
      <p>The console strip across the front of the board holds the electronics and labels.</p>

      <h2>How the design got here</h2>
      <DataTable caption="Design history" columns={["Version", "When (2026)", "What changed"]} rows={VERSION_HISTORY.map((v) => [v.version, v.when, v.what])} />

      <h2>Still working out</h2>
      <ul>
        {OPEN_ITEMS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}
