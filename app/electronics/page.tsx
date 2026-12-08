import type { Metadata } from "next";
import { BreadboardLab } from "@/components/BreadboardLab";
import { DataTable } from "@/components/DataTable";
import { PageIntro } from "@/components/PageIntro";
import { StatusLabel } from "@/components/StatusLabel";
import { LOOP, PARTS, STATES, WIRING_NOTES } from "@/content/electronics";

export const metadata: Metadata = { title: "Electronics" };

export default function ElectronicsPage() {
  return (
    <>
      <PageIntro title="Electronics" path="/electronics" scene="electronics">
        <p>
          The model runs on one ESP32. The controller sits on a tray at the front of the board, and each sensor and actuator sits in the room it belongs to: the sensor in life support, the mist maker and pump in the airlock, the lights upstairs.
        </p>
      </PageIntro>

      <h2>The bench</h2>
      <p>This is how the parts connect on the breadboard, following our wiring sheet of October 27. Solid wires are in that sheet. Dashed wires are for parts we own but have not wired in yet.</p>
      <BreadboardLab />
      <p className="note">This drawing shows the plan. It is not a record of a tested build: which header powers the mist board and what its switch does still have to be confirmed on the bench.</p>

      <h2>Parts and where they go</h2>
      <DataTable
        caption="Electronics parts"
        columns={["Part", "Where", "What it does", "Pin", "Status"]}
        rows={PARTS.map((p) => [p.part, p.where, p.job, p.pin, <StatusLabel key="s" status={p.status} />])}
      />
      <p className="note">“On hand” means we own the part. It does not mean it is wired into the version 2 model yet.</p>

      <h2>How the parts map to the loop</h2>
      <DataTable caption="Sense, understand, respond" columns={["Step", "What the habitat does", "Parts in the model"]} rows={LOOP.map((l) => [<strong key="s">{l.step}</strong>, l.habitat, l.parts])} />

      <h2>Wiring rules we follow</h2>
      <ul>
        {WIRING_NOTES.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>

      <h2>Controller states from version 1</h2>
      <p>This is the rule-based controller we designed for version 1. It was never wired. The agent will replace the thresholds with what it learns, and the ESP32 keeps the safety limits.</p>
      <DataTable caption="Controller states" columns={["State", "Lighting", "Other", "Enters when"]} rows={STATES.map((s) => [s.state, s.lighting, s.other, s.when])} />

      <p className="muted">Wiring photos and firmware will be added here as each part is finished.</p>
    </>
  );
}
