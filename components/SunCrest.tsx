/**
 * The sun medallion at the top of the home map: an engraved rosette inside fine rings with hairline rays.
 * It is our own design. It turns once every four minutes (see .dm-crest in the stylesheet) and stays still
 * for visitors who ask for reduced motion. Coordinates are map units (1480 x 832).
 */
const CX = 740;
const CY = 34;
const fixed = (value: number) => value.toFixed(1);

function polar(radius: (angle: number) => number, steps = 540): string {
  const points = Array.from({ length: steps + 1 }, (_, index) => {
    const angle = (index / steps) * Math.PI * 2;
    const r = radius(angle);
    return `${fixed(CX + Math.cos(angle) * r)} ${fixed(CY + Math.sin(angle) * r)}`;
  });
  return `M${points.join("L")}Z`;
}

const OUTER_LACE = Array.from({ length: 8 }, (_, k) => polar((t) => 74 * (0.66 + 0.34 * Math.cos(12 * t + (k * Math.PI) / 4))));
const INNER_LACE = Array.from({ length: 6 }, (_, k) => polar((t) => 40 * (0.6 + 0.4 * Math.cos(8 * t + (k * Math.PI) / 3))));
const SCALLOPS = polar((t) => 115 + 9 * Math.abs(Math.sin(18 * t)));
const RINGS: readonly { r: number; opacity: number; dash?: string }[] = [
  { r: 12, opacity: 0.9 }, { r: 44, opacity: 0.7 }, { r: 78, opacity: 0.8 }, { r: 82, opacity: 0.45 },
  { r: 104, opacity: 0.5, dash: "1 3" }, { r: 126, opacity: 0.7 }, { r: 129, opacity: 0.35 },
];
const RAYS = Array.from({ length: 72 }, (_, k) => {
  const angle = (k * Math.PI) / 36;
  const reach = k % 6 === 0 ? 196 : k % 2 === 0 ? 158 : 144;
  return { x1: fixed(CX + Math.cos(angle) * 132), y1: fixed(CY + Math.sin(angle) * 132), x2: fixed(CX + Math.cos(angle) * reach), y2: fixed(CY + Math.sin(angle) * reach), opacity: k % 6 === 0 ? 0.6 : 0.32 };
});

export function SunCrest() {
  return (
    <svg className="dm-crest" viewBox="0 0 1480 832" aria-hidden="true">
      <g>
        {OUTER_LACE.map((d, index) => (
          <path key={`o${index}`} d={d} opacity={0.5} />
        ))}
        {INNER_LACE.map((d, index) => (
          <path key={`i${index}`} d={d} opacity={0.6} />
        ))}
        {RINGS.map((ring) => (
          <circle key={ring.r} cx={CX} cy={CY} r={ring.r} opacity={ring.opacity} strokeDasharray={ring.dash} />
        ))}
        <path d={SCALLOPS} opacity={0.55} />
        {RAYS.map((ray, index) => (
          <line key={index} {...ray} />
        ))}
      </g>
    </svg>
  );
}
