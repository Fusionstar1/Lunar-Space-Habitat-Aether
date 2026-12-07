/** Plain text label so a reader can tell built work from planned work at a glance. */
export function StatusLabel({ status }: { status: string }) {
  const tone = status === "Done" || status === "On hand" || status === "Tested on data" ? "solid" : status === "In progress" ? "active" : "open";
  return <span className={`status status-${tone}`}>{status}</span>;
}
