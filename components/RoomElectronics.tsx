"use client";

import type { Placement } from "@/content/roomElectronics";
import { StatusLabel } from "./StatusLabel";

/**
 * The detailed electronics list for one room: where each part sits, what it does, what it checks,
 * how the agent uses it and how it is fitted on the model. The numbers match the markers on the 3D model.
 */
export function ElectronicsList({ items, activeId, onPick }: { items: readonly Placement[]; activeId: string | null; onPick: (id: string | null) => void }) {
  if (items.length === 0) return <p className="panel-meta">No electronics are planned for this room.</p>;
  return (
    <ol className="part-list">
      {items.map((item, index) => {
        const open = item.id === activeId;
        return (
          <li key={item.id} className={open ? "is-open" : undefined}>
            <button type="button" className="part-head" aria-expanded={open} onClick={() => onPick(open ? null : item.id)}>
              <span className={`part-dot part-dot-${item.part.status === "On hand" ? "have" : item.part.status === "Planned" ? "plan" : "idea"}`}>{index + 1}</span>
              <span className="part-name">
                <strong>{item.part.name}</strong>
                <span className="panel-meta">{item.where}</span>
              </span>
              <StatusLabel status={item.part.status} />
            </button>
            {open ? (
              <dl className="part-detail">
                <dt>What it does</dt>
                <dd>{item.does}</dd>
                <dt>What it checks</dt>
                <dd>{item.checks}</dd>
                <dt>How the agent uses it</dt>
                <dd>{item.agent}</dd>
                <dt>On the model</dt>
                <dd>{item.model}</dd>
              </dl>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
