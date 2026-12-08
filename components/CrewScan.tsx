"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { CAMERA_RULES, CREW, SIGNALS, type CrewMember, type Region } from "@/content/faceScan";
import { SPRING, SPRING_SNAPPY } from "./motion";

/**
 * Camera check-in demo. Pick a crew member; the view zooms into a plain mask (not a real face), a scan line
 * passes over it, and the readings appear next to the part of the face they come from.
 * State is a small machine per selection: "scanning" then "done". All values are illustrative.
 */

const SCAN_MS = 1500;

/** Points the scan "finds" on the mask, drawn as small dots. */
const POINTS: readonly (readonly [number, number])[] = [
  [150, 52], [104, 72], [196, 72], [78, 118], [222, 118], [84, 132], [132, 128], [168, 128], [216, 132],
  [86, 160], [108, 152], [130, 160], [108, 168], [170, 160], [192, 152], [214, 160], [192, 168],
  [150, 150], [146, 186], [138, 215], [150, 222], [162, 215], [66, 190], [234, 190], [92, 214], [208, 214],
  [118, 262], [134, 256], [150, 259], [166, 256], [182, 262], [150, 272], [104, 286], [196, 286], [126, 308], [174, 308], [150, 326],
];
const MESH = "M150 52 L104 72 L78 118 L66 190 L104 286 L150 326 L196 286 L234 190 L222 118 L196 72 Z M84 132 L132 128 L150 150 L168 128 L216 132 M150 150 L138 215 L162 215 Z M92 214 L138 215 M162 215 L208 214 M92 214 L118 262 L182 262 L208 214 M118 262 L104 286 M182 262 L196 286 M66 190 L92 214 M234 190 L208 214";

function Mask({ member, active, scanning }: { member: CrewMember; active: Region | null; scanning: boolean }) {
  const lid = 11 * member.eyes;
  const dip = member.brow * 9;
  const on = (region: Region) => (active === region ? " is-on" : "");
  return (
    <svg className="scan-mask" viewBox="0 0 300 360" role="img" aria-label={`A plain mask standing in for ${member.name}; it is not a real face`}>
      <defs>
        <linearGradient id="scan-skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b2a66" />
          <stop offset="1" stopColor="#170e2c" />
        </linearGradient>
        <clipPath id="scan-clip">
          <path d="M150 30 C80 30 55 90 58 160 C60 230 95 310 150 330 C205 310 240 230 242 160 C245 90 220 30 150 30Z" />
        </clipPath>
      </defs>
      <path className="scan-head" d="M150 30 C80 30 55 90 58 160 C60 230 95 310 150 330 C205 310 240 230 242 160 C245 90 220 30 150 30Z" fill="url(#scan-skin)" />
      <path className="scan-mesh" d={MESH} />
      {/* where the pulse is read: forehead and both cheeks */}
      <g className={`scan-region${on("skin")}`}>
        <rect x="112" y="76" width="76" height="34" rx="8" />
        <rect x="74" y="188" width="40" height="34" rx="8" />
        <rect x="186" y="188" width="40" height="34" rx="8" />
      </g>
      <g className={`scan-region is-line${on("brows")}`}>
        <path d={`M84 ${132 + dip * 0.2} Q108 ${120 + dip} 132 ${128 + dip}`} />
        <path d={`M216 ${132 + dip * 0.2} Q192 ${120 + dip} 168 ${128 + dip}`} />
      </g>
      <g className={`scan-region is-line${on("eyes")}`}>
        <ellipse cx="108" cy="160" rx="23" ry={Math.max(2.5, lid)} />
        <ellipse cx="192" cy="160" rx="23" ry={Math.max(2.5, lid)} />
        <circle cx="108" cy="160" r={Math.min(5, lid * 0.6)} />
        <circle cx="192" cy="160" r={Math.min(5, lid * 0.6)} />
      </g>
      <path className="scan-nose" d="M150 150 L138 215 L162 215" />
      <g className={`scan-region is-line${on("mouth")}`}>
        <path d="M118 262 Q150 276 182 262" />
        <path d="M134 256 Q150 262 166 256" />
      </g>
      <g className={`scan-region is-line${on("head")}`}>
        <path d="M150 18 V342 M40 160 H260" strokeDasharray="3 7" />
        <circle cx="150" cy="160" r="128" strokeDasharray="2 9" />
      </g>
      {POINTS.map(([x, y], index) => (
        <circle key={index} className="scan-point" cx={x} cy={y} r="1.9" style={{ animationDelay: `${(y / 360) * SCAN_MS}ms` }} />
      ))}
      {scanning ? (
        <g clipPath="url(#scan-clip)">
          <rect className="scan-line" x="40" y="0" width="220" height="26" />
        </g>
      ) : null}
      {!member.cameraOn ? (
        <g className="scan-off">
          <rect x="52" y="140" width="196" height="44" rx="10" />
          <text x="150" y="168" textAnchor="middle">
            Camera off
          </text>
        </g>
      ) : null}
    </svg>
  );
}

export function CrewScan() {
  const [memberId, setMemberId] = useState<string>(CREW[1]?.id ?? "a");
  const [scanning, setScanning] = useState(true);
  const [active, setActive] = useState<Region | null>(null);
  const member = CREW.find((item) => item.id === memberId) ?? CREW[0];

  useEffect(() => {
    setScanning(true);
    setActive(null);
    const done = window.setTimeout(() => setScanning(false), SCAN_MS);
    return () => window.clearTimeout(done);
  }, [memberId]);

  if (!member) return null;
  const changed = member.readings.filter((reading) => reading.level === "changed").length;

  return (
    <section className="scan" aria-label="Camera check-in demo">
      <div className="scan-top">
        <span className="micro">Idea · not built · every value here is made up</span>
        <div className="scan-crew" role="group" aria-label="Pick a crew member">
          {CREW.map((item) => (
            <motion.button key={item.id} type="button" aria-pressed={item.id === member.id} onClick={() => setMemberId(item.id)} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} transition={SPRING_SNAPPY}>
              {item.id === member.id ? <motion.span layoutId="scan-pick" className="scan-pick" transition={SPRING} /> : null}
              <span className="scan-dot" data-on={item.cameraOn} />
              <span>
                <b>{item.name}</b>
                <i>{item.room}</i>
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="scan-body">
        <div className="scan-view">
          <span className="scan-corner is-tl" />
          <span className="scan-corner is-tr" />
          <span className="scan-corner is-bl" />
          <span className="scan-corner is-br" />
          <AnimatePresence mode="wait">
            <motion.div key={member.id} className="scan-zoom" initial={{ opacity: 0, scale: 0.22, filter: "blur(10px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} exit={{ opacity: 0, scale: 1.25, filter: "blur(8px)" }} transition={SPRING}>
              <Mask member={member} active={active} scanning={scanning && member.cameraOn} />
            </motion.div>
          </AnimatePresence>
          <span className="scan-tag micro">
            {member.room} camera · {member.cameraOn ? (scanning ? "reading" : "done") : "off for this person"}
          </span>
        </div>

        <div className="scan-panel">
          <h3>{member.name}</h3>
          <p className="scan-state" data-level={!member.cameraOn ? "off" : changed ? "changed" : "normal"}>
            {!member.cameraOn ? "Camera check-in switched off" : scanning ? "Reading…" : changed ? `${changed} of ${member.readings.length} signals away from their own normal` : "All signals near their own normal"}
          </p>
          {member.readings.length > 0 ? (
            <ul className="scan-list">
              {member.readings.map((reading, index) => (
                <motion.li key={`${member.id}-${reading.id}`} data-level={reading.level} onPointerEnter={() => setActive(reading.region)} onPointerLeave={() => setActive(null)} onFocus={() => setActive(reading.region)} onBlur={() => setActive(null)} tabIndex={0} initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={scanning ? { opacity: 0.25, y: 0, filter: "blur(3px)" } : { opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ ...SPRING, delay: scanning ? 0 : index * 0.04 }}>
                  <span>{reading.label}</span>
                  <b>{scanning ? "· · ·" : reading.value}</b>
                  <i>usual {reading.usual}</i>
                </motion.li>
              ))}
            </ul>
          ) : null}
          <AnimatePresence mode="wait">
            {!scanning || !member.cameraOn ? (
              <motion.div key={member.id} className="scan-result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={SPRING}>
                <p>{member.summary}</p>
                <span className="micro">What the habitat would do</span>
                <ul>
                  {member.response.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
      <p className="scan-foot">The mask stands in for a face; it is not a real person. Point at a reading to see where on the face it comes from. A reading is a change from that person’s own normal, never a diagnosis.</p>
    </section>
  );
}

/** The plain-words explanation that sits under the demo. */
export function CrewScanNotes() {
  return (
    <>
      <h3>What a camera can and cannot tell us</h3>
      <div className="scan-signals">
        {SIGNALS.map((signal) => (
          <div key={signal.name}>
            <b>{signal.name}</b>
            <p>{signal.how}</p>
            <span>{signal.trust}</span>
          </div>
        ))}
      </div>
      <h3>The rules for the cameras</h3>
      <ul>
        {CAMERA_RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </>
  );
}
