/**
 * Page switches. Each destination can have its own kind of switch; everything else gets the star jump.
 * Pure data and timing, kept apart from the component so it can be unit tested.
 */

export type SwitchKind = "warp" | "airlock" | "pulse" | "boot";

/** Which pages get their own switch. Add a line here to give another page one. */
const KIND_BY_PATH: Readonly<Record<string, SwitchKind>> = {
  "/habitat": "airlock", // you enter the habitat through its airlock
  "/ai": "pulse", // the AI & sound page arrives on a wave of sound
  "/electronics": "boot", // the electronics page powers on behind a sweeping light bar
};

/** How long each part takes, in milliseconds: covering the old page, then uncovering the new one. */
export const SWITCH_MS: Readonly<Record<SwitchKind, { cover: number; reveal: number }>> = {
  warp: { cover: 620, reveal: 680 },
  airlock: { cover: 520, reveal: 640 },
  pulse: { cover: 560, reveal: 620 },
  boot: { cover: 520, reveal: 600 },
};

/** Give up waiting for the new page and uncover whatever is there. */
export const SWITCH_SAFETY_MS = 4000;

export function switchKind(path: string): SwitchKind {
  return KIND_BY_PATH[path] ?? "warp";
}

/** 0..1 eased so motion starts and ends gently. */
export function ease(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

/**
 * How far into the jump we are, 0 (page fully visible) to 1 (fully covered).
 * It climbs during the cover part and falls during the reveal part.
 */
export function coverAmount(phase: "cover" | "hold" | "reveal", elapsedMs: number, kind: SwitchKind): number {
  if (!(elapsedMs >= 0)) throw new RangeError("elapsedMs must be zero or more");
  const times = SWITCH_MS[kind];
  if (phase === "cover") return ease(elapsedMs / times.cover);
  if (phase === "hold") return 1;
  return 1 - ease(elapsedMs / times.reveal);
}
