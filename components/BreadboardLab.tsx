"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { BOARD, ESP32_PINS, PARTS, WIRES, type Wire, type WireColor, type WiringPart } from "@/content/wiring";
import { createStage, FLOOR_TOP_MM, MM_PER_M, WALL_MM, type Stage } from "@/lib/stage";
import { GlowButton, SPRING, Stagger, StaggerItem } from "./motion";
import { StatusLabel } from "./StatusLabel";

/**
 * The electronics bench: a drawn breadboard with every part and wire from our build sheet,
 * and a small view of the habitat showing where the picked part goes on the model.
 * Pick a part and its wires draw themselves while everything else dims.
 */

const WIRE_COLORS: Record<WireColor, string> = { power: "#ff5d5d", ground: "#3a3f52", data: "#49d17d", signal: "#ffd24a", usb: "#b8c0d6", open: "#b48cff" };
const WIRE_LEGEND: readonly { color: WireColor; label: string }[] = [
  { color: "power", label: "5 V" },
  { color: "ground", label: "Ground" },
  { color: "data", label: "LED data" },
  { color: "signal", label: "Mist signal" },
  { color: "open", label: "Not decided yet" },
];
const FETCH_TIMEOUT_MS = 20_000;

function wirePath(wire: Wire): string {
  const [ax, ay] = wire.a;
  const [bx, by] = wire.b;
  return `M ${ax} ${ay} C ${ax} ${ay + wire.bend[0]}, ${bx} ${by + wire.bend[1]}, ${bx} ${by}`;
}

const columns = Array.from({ length: BOARD.columns }, (_, i) => BOARD.x0 + BOARD.pitch * i);
const railRows = Object.values(BOARD.rails);
const stripRows = [...BOARD.rowsTop, ...BOARD.rowsBottom];

/** A part on the bench. Clicking it selects it; unselected parts dim. */
function PartGroup({ id, label, hit, selected, onPick, children }: { id: string; label: string; hit: readonly [number, number, number, number]; selected: string | null; onPick: (id: string) => void; children: React.ReactNode }) {
  const dim = selected !== null && selected !== id;
  return (
    <motion.g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={selected === id}
      className="bb-part"
      animate={{ opacity: dim ? 0.38 : 1 }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={SPRING}
      onClick={() => onPick(id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onPick(id);
        }
      }}
    >
      {/* an invisible pad so the whole part is clickable, not only its painted shapes */}
      <rect x={hit[0]} y={hit[1]} width={hit[2]} height={hit[3]} fill="transparent" />
      {children}
    </motion.g>
  );
}

function Bench({ selected, onPick }: { selected: string | null; onPick: (id: string) => void }) {
  const boardRight = BOARD.x0 + BOARD.pitch * (BOARD.columns - 1) + 22;
  return (
    <svg className="bb" viewBox="0 0 980 600" role="group" aria-label="Breadboard wiring diagram. Pick a part to trace its wires.">
      <defs>
        <linearGradient id="bb-board" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3efe2" />
          <stop offset="1" stopColor="#dcd6c4" />
        </linearGradient>
        <linearGradient id="bb-pcb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#20242e" />
          <stop offset="1" stopColor="#0d0f15" />
        </linearGradient>
        <filter id="bb-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* the breadboard itself */}
      <g>
        <rect x="150" y="166" width={boardRight - 150} height="248" rx="8" fill="url(#bb-board)" stroke="#b9b29c" />
        <rect x="150" y="291" width={boardRight - 150} height="8" fill="#c9c2ae" />
        {[BOARD.rails.topPlus, BOARD.rails.bottomPlus].map((y) => (
          <line key={y} x1="218" x2={boardRight - 10} y1={y - 7} y2={y - 7} stroke="#e0463e" strokeWidth="1.4" />
        ))}
        {[BOARD.rails.topMinus, BOARD.rails.bottomMinus].map((y) => (
          <line key={y} x1="218" x2={boardRight - 10} y1={y + 7} y2={y + 7} stroke="#3d6fd6" strokeWidth="1.4" />
        ))}
        {railRows.map((y) => columns.filter((_, i) => i % 6 !== 5).map((x) => <rect key={`${x}-${y}`} x={x - 2.2} y={y - 2.2} width="4.4" height="4.4" rx="1" fill="#2a2d36" />))}
        {stripRows.map((y) => columns.map((x) => <rect key={`${x}-${y}`} x={x - 2.2} y={y - 2.2} width="4.4" height="4.4" rx="1" fill="#2a2d36" />))}
        <text x={boardRight - 6} y={BOARD.rails.topPlus + 3} className="bb-tiny" fill="#e0463e">
          +
        </text>
        <text x={boardRight - 6} y={BOARD.rails.topMinus + 3} className="bb-tiny" fill="#3d6fd6">
          −
        </text>
      </g>

      {/* MB102 power module and the 9 V adapter */}
      <PartGroup id="power" hit={[14, 166, 196, 250]} label="MB102 power module" selected={selected} onPick={onPick}>
        <rect x="128" y="172" width="78" height="236" rx="4" fill="url(#bb-pcb)" stroke="#3a4152" />
        <rect x="112" y="268" width="40" height="44" rx="3" fill="#15171d" stroke="#3a4152" />
        <circle cx="132" cy="290" r="9" fill="#05060a" stroke="#5a6278" />
        <rect x="170" y="196" width="22" height="10" rx="2" fill="#f2c94c" />
        <rect x="170" y="374" width="22" height="10" rx="2" fill="#f2c94c" />
        <circle cx="181" cy="240" r="4" fill="#52e07a" filter="url(#bb-glow)" />
        <rect x="160" y="320" width="34" height="22" rx="2" fill="#9aa3b8" />
        <text x="167" y="262" className="bb-label" fill="#cfd6e6">
          MB102
        </text>
        <text x="171" y="222" className="bb-tiny" fill="#f2c94c">
          5V
        </text>
        <rect x="22" y="268" width="52" height="44" rx="6" fill="#15171d" stroke="#3a4152" />
        <text x="30" y="294" className="bb-label" fill="#cfd6e6">
          9 V
        </text>
        <text x="20" y="330" className="bb-tiny" fill="#a9a6c4">
          wall adapter
        </text>
      </PartGroup>

      {/* ESP32 */}
      <PartGroup id="esp32" hit={[296, 462, 272, 104]} label="ESP32-WROOM" selected={selected} onPick={onPick}>
        <rect x="300" y="470" width="262" height="90" rx="5" fill="url(#bb-pcb)" stroke="#3a4152" />
        <rect x="318" y="492" width="84" height="50" rx="3" fill="#aeb6c8" />
        <text x="330" y="522" className="bb-label" fill="#1b1e27">
          ESP32
        </text>
        <rect x="540" y="500" width="24" height="30" rx="2" fill="#9aa3b8" />
        {Array.from({ length: 19 }, (_, i) => (
          <g key={i}>
            <circle cx={312 + i * 12.5} cy="474" r="2.4" fill="#d9b24a" />
            <circle cx={312 + i * 12.5} cy="556" r="2.4" fill="#d9b24a" />
          </g>
        ))}
        {(
          [
            ["GND", ESP32_PINS.gnd],
            ["GPIO 5", ESP32_PINS.gpio5],
            ["GPIO 16", ESP32_PINS.gpio16],
          ] as const
        ).map(([name, [x, y]]) => (
          <g key={name}>
            <circle cx={x} cy={y} r="4.5" fill="#f2c94c" stroke="#0d0f15" />
            <text x={x - 14} y={y + 22} className="bb-tiny" fill="#f2c94c">
              {name}
            </text>
          </g>
        ))}
        <text x="430" y="548" className="bb-tiny" fill="#a9a6c4">
          38 pins · beside the board
        </text>
      </PartGroup>

      {/* laptop */}
      <PartGroup id="laptop" hit={[684, 472, 128, 100]} label="Laptop" selected={selected} onPick={onPick}>
        <rect x="700" y="478" width="96" height="60" rx="4" fill="#1b1f2b" stroke="#5a6278" />
        <rect x="708" y="486" width="80" height="44" rx="2" fill="#0b1830" />
        <path d="M716 518 l12 -14 l10 8 l14 -18 l12 12 l12 -6" fill="none" stroke="#86d4ff" strokeWidth="1.6" />
        <rect x="688" y="540" width="120" height="8" rx="3" fill="#8a93a8" />
        <text x="722" y="566" className="bb-label" fill="#cfd6e6">
          Laptop
        </text>
      </PartGroup>

      {/* LED strip */}
      <PartGroup id="leds" hit={[426, 34, 420, 56]} label="WS2812B LED strip" selected={selected} onPick={onPick}>
        <rect x="430" y="58" width="390" height="28" rx="4" fill="#f4f4f0" stroke="#b9b29c" />
        {Array.from({ length: 13 }, (_, i) => (
          <rect key={i} x={452 + i * 28} y="64" width="16" height="16" rx="2" className="bb-pixel" style={{ animationDelay: `${i * 0.12}s` }} />
        ))}
        <text x="600" y="48" className="bb-label" fill="#cfd6e6">
          WS2812B strip → floor 2 loop
        </text>
        <text x="826" y="76" className="bb-tiny" fill="#a9a6c4">
          DI ▸
        </text>
      </PartGroup>

      {/* mist maker */}
      <PartGroup id="mist" hit={[858, 204, 106, 186]} label="Mist maker" selected={selected} onPick={onPick}>
        <rect x="866" y="226" width="92" height="66" rx="4" fill="url(#bb-pcb)" stroke="#3a4152" />
        <circle cx="928" cy="258" r="13" fill="#2c3040" stroke="#c0762f" strokeWidth="3" />
        {(["G", "V", "S"] as const).map((pin, i) => (
          <g key={pin}>
            <rect x="864" y={238 + i * 15} width="8" height="8" fill="#f4f4f0" />
            <text x="878" y={246 + i * 15} className="bb-tiny" fill="#cfd6e6">
              {pin}
            </text>
          </g>
        ))}
        <path d="M 920 292 C 920 320, 900 320, 900 340" fill="none" stroke="#d8d8d8" strokeWidth="2" />
        <circle cx="900" cy="352" r="14" fill="#d9dde6" stroke="#8a93a8" />
        <circle cx="900" cy="352" r="4" fill="#8a93a8" />
        <path className="bb-mist" d="M 892 332 q 4 -8 0 -16 M 900 330 q 4 -9 0 -18 M 908 332 q 4 -8 0 -16" fill="none" stroke="#bfe8ff" strokeWidth="1.6" strokeLinecap="round" />
        <text x="868" y="218" className="bb-label" fill="#cfd6e6">
          Mist maker
        </text>
        <text x="870" y="384" className="bb-tiny" fill="#a9a6c4">
          disc → airlock
        </text>
      </PartGroup>

      {/* DHT11 */}
      <PartGroup id="dht11" hit={[190, 42, 150, 76]} label="DHT11 sensor" selected={selected} onPick={onPick}>
        <rect x="196" y="48" width="52" height="60" rx="3" fill="#2f7fd6" stroke="#1c4f8a" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={203 + (i % 4) * 10} y={56 + Math.floor(i / 4) * 10} width="6" height="6" fill="#1c4f8a" />
        ))}
        {[208, 222, 236].map((x) => (
          <rect key={x} x={x - 1.5} y="106" width="3" height="8" fill="#d9b24a" />
        ))}
        <text x="256" y="72" className="bb-label" fill="#cfd6e6">
          DHT11
        </text>
        <text x="256" y="88" className="bb-tiny" fill="#a9a6c4">
          → utility room
        </text>
      </PartGroup>

      {/* air pump */}
      <PartGroup id="pump" hit={[856, 472, 96, 102]} label="Air pump" selected={selected} onPick={onPick}>
        <rect x="862" y="478" width="84" height="54" rx="12" fill="#3b4254" stroke="#5a6278" />
        <circle cx="904" cy="505" r="15" fill="#20242e" stroke="#8a93a8" />
        <path className="bb-fan" d="M904 505 l0 -12 M904 505 l10 6 M904 505 l-10 6" stroke="#bfe8ff" strokeWidth="2.4" strokeLinecap="round" />
        <text x="874" y="552" className="bb-label" fill="#cfd6e6">
          Air pump
        </text>
        <text x="866" y="568" className="bb-tiny" fill="#a9a6c4">
          → airlock
        </text>
        <rect x="596" y="424" width="88" height="24" rx="4" fill="none" stroke="#b48cff" strokeDasharray="4 4" />
        <text x="604" y="440" className="bb-tiny" fill="#b48cff">
          switch + pin: TBD
        </text>
      </PartGroup>

      {/* wires, drawn last so they sit on top */}
      <g fill="none" strokeLinecap="round" pointerEvents="none">
        {WIRES.map((wire) => {
          const active = selected === null || selected === wire.part;
          return (
            <motion.path
              key={`${wire.id}-${selected === wire.part ? "on" : "idle"}`}
              d={wirePath(wire)}
              stroke={WIRE_COLORS[wire.color]}
              strokeWidth={wire.color === "usb" ? 5 : 3.2}
              strokeDasharray={wire.open ? "7 7" : undefined}
              filter={selected === wire.part ? "url(#bb-glow)" : undefined}
              initial={selected === wire.part && !wire.open ? { pathLength: 0, opacity: 1 } : false}
              animate={{ pathLength: 1, opacity: active ? 1 : 0.1 }}
              transition={{ pathLength: { type: "spring", stiffness: 90, damping: 20 }, opacity: { duration: 0.2 } }}
            />
          );
        })}
      </g>
    </svg>
  );
}

/** A small view of the habitat with a beacon where the picked part sits. */
function PartLocator({ part }: { part: WiringPart | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const partRef = useRef<WiringPart | null>(part);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    partRef.current = part;
  }, [part]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const abort = new AbortController();
    const timeout = window.setTimeout(() => abort.abort(), FETCH_TIMEOUT_MS);
    let disposed = false;
    let stage: Stage | undefined;
    const owned: { dispose(): void }[] = [];

    (async () => {
      const THREE = await import("three");
      if (disposed) return;
      stage = await createStage(THREE, canvas, abort.signal);
      if (disposed) {
        stage.dispose();
        return;
      }
      const live = stage;
      const own = <T extends { dispose(): void }>(item: T): T => {
        owned.push(item);
        return item;
      };
      const { model } = live;

      // display board, console tray and laptop
      const board = new THREE.Mesh(own(new THREE.PlaneGeometry(609.6, 609.6)), own(new THREE.MeshStandardMaterial({ color: 0x0c1017, roughness: 1 })));
      board.position.set(300, 150.2, -6);
      const tray = new THREE.Mesh(own(new THREE.BoxGeometry(170, 56, 6)), own(new THREE.MeshStandardMaterial({ color: 0xe9e4d4 })));
      tray.position.set(...live.toCad(4.6, 10.4, 1));
      const laptop = new THREE.Mesh(own(new THREE.BoxGeometry(46, 30, 4)), own(new THREE.MeshStandardMaterial({ color: 0xcfd6e2, emissive: 0x1c3a33, emissiveIntensity: 0.6 })));
      laptop.position.set(...live.toCad(6.9, 10.6, 2));
      model.root.add(board, tray, laptop);

      // beacon: two rings and a pillar of light
      const ringGeometry = own(new THREE.RingGeometry(0.82, 1, 48));
      const rings = [0, 0.5].map((offset) => {
        const material = own(new THREE.MeshBasicMaterial({ color: 0x62e3b3, transparent: true, opacity: 0, side: THREE.DoubleSide, depthTest: false, blending: THREE.AdditiveBlending }));
        const mesh = new THREE.Mesh(ringGeometry, material);
        mesh.renderOrder = 5;
        model.root.add(mesh);
        return { mesh, material, offset };
      });
      const pillarMaterial = own(new THREE.MeshBasicMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.35, depthTest: false, blending: THREE.AdditiveBlending }));
      const pillar = new THREE.Mesh(own(new THREE.CylinderGeometry(3, 3, 1, 12)), pillarMaterial);
      pillar.rotation.x = Math.PI / 2;
      pillar.renderOrder = 5;
      model.root.add(pillar);

      // the LED loop around the floor-2 wall, shown when the strip is picked
      const loopPoints: number[] = [];
      const deck = { x0: 1.15, x1: 10.85, y0: 0.35, y1: 7.05, r: 1.05 };
      const corners: [number, number, number][] = [
        [deck.x1 - deck.r, deck.y0 + deck.r, -Math.PI / 2],
        [deck.x1 - deck.r, deck.y1 - deck.r, 0],
        [deck.x0 + deck.r, deck.y1 - deck.r, Math.PI / 2],
        [deck.x0 + deck.r, deck.y0 + deck.r, Math.PI],
      ];
      for (const [cx, cy, start] of corners) {
        for (let i = 0; i <= 8; i++) {
          const angle = start + (i / 8) * (Math.PI / 2);
          loopPoints.push(...live.toCad(cx + Math.cos(angle) * deck.r, cy + Math.sin(angle) * deck.r, FLOOR_TOP_MM[2] + WALL_MM - 8));
        }
      }
      const loopGeometry = own(new THREE.BufferGeometry());
      loopGeometry.setAttribute("position", new THREE.Float32BufferAttribute(loopPoints, 3));
      const loopColors = new Float32Array(loopPoints.length);
      loopGeometry.setAttribute("color", new THREE.BufferAttribute(loopColors, 3));
      const loop = new THREE.LineLoop(loopGeometry, own(new THREE.LineBasicMaterial({ vertexColors: true, depthTest: false, transparent: true })));
      loop.renderOrder = 6;
      model.root.add(loop);
      const hue = new THREE.Color();

      live.view.autoRotate = true;
      live.onFrame = (_dt, clock, calm) => {
        const current = partRef.current;
        const view = current?.view ?? "all";
        Object.assign(live.view, {
          floor2Lift: view === "floor1" ? 220 : 0,
          crownLift: view === "all" ? 0 : view === "floor2" ? 260 : 480,
          floor2Opacity: view === "floor1" ? 0 : 1,
          crownOpacity: view === "all" ? 1 : 0,
        });
        const spot = current?.spot ?? { x: 6, y: 5.6, floor: 1 as const };
        const base = spot.floor === 0 ? 2 : FLOOR_TOP_MM[spot.floor];
        live.view.focus = { x: spot.x, y: spot.y, z: base + (current ? 40 : 110) };
        live.view.distance = current ? (current.id === "leds" ? 1500 : spot.floor === 0 ? 1500 : 1150) : 2100;

        const [x, y, z] = live.toCad(spot.x, spot.y, base + 6);
        rings.forEach((ring) => {
          ring.mesh.visible = current !== null;
          const phase = calm ? 0.5 : (clock * 0.6 + ring.offset) % 1;
          const radius = MM_PER_M * (0.35 + phase * 0.9);
          ring.mesh.position.set(x, y, z);
          ring.mesh.scale.set(radius, radius, 1);
          ring.material.opacity = calm ? 0.8 : Math.sin(Math.PI * phase) * 0.95;
        });
        pillar.visible = current !== null && current.id !== "leds";
        pillar.position.set(x, y, z + 90);
        pillar.scale.set(1, 180, 1);
        pillarMaterial.opacity = calm ? 0.3 : 0.22 + 0.16 * Math.sin(clock * 3);

        loop.visible = current?.id === "leds";
        if (loop.visible) {
          for (let i = 0; i < loopColors.length / 3; i++) {
            hue.setHSL((i / (loopColors.length / 3) + (calm ? 0 : clock * 0.12)) % 1, 0.9, 0.6);
            hue.toArray(loopColors, i * 3);
          }
          loopGeometry.attributes.color!.needsUpdate = true;
        }
      };
    })()
      .catch((error: unknown) => {
        if (!disposed) {
          console.error("Part locator failed", error);
          setFailed(true);
        }
      })
      .finally(() => window.clearTimeout(timeout));

    return () => {
      disposed = true;
      abort.abort();
      window.clearTimeout(timeout);
      owned.forEach((item) => item.dispose());
      stage?.dispose();
    };
  }, []);

  return (
    <div className="lab-locator">
      <canvas ref={canvasRef} aria-label={part ? `The habitat model with a beacon at: ${part.where}` : "The habitat model. Pick a part to see where it goes."} />
      {failed ? <p className="viewer-msg">The 3D view could not start in this browser.</p> : null}
      <p className="lab-locator-tag">{part ? part.where : "Pick a part to see where it goes on the model"}</p>
    </div>
  );
}

export function BreadboardLab() {
  const [selected, setSelected] = useState<string | null>(null);
  const part = PARTS.find((item) => item.id === selected) ?? null;
  const pick = (id: string) => setSelected((current) => (current === id ? null : id));
  const partWires = WIRES.filter((wire) => wire.part === selected);

  return (
    <section className="lab" aria-label="Electronics bench">
      <div className="lab-bench">
        <Bench selected={selected} onPick={pick} />
        <ul className="lab-legend">
          {WIRE_LEGEND.map((item) => (
            <li key={item.color}>
              <span style={{ background: WIRE_COLORS[item.color] }} className={item.color === "open" ? "is-open" : ""} />
              {item.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="lab-side">
        <div>
          <span className="run-label">Parts</span>
        <Stagger as="ul" className="lab-parts" immediate>
          {PARTS.map((item) => (
            <StaggerItem as="li" key={item.id}>
              <GlowButton className="lab-part" aria-pressed={selected === item.id} onClick={() => pick(item.id)}>
                {selected === item.id ? <motion.span layoutId="lab-part-pill" className="lab-part-pill" transition={SPRING} /> : null}
                <strong>{item.name}</strong>
                <span>{item.role}</span>
              </GlowButton>
            </StaggerItem>
          ))}
        </Stagger>
        </div>
        <PartLocator part={part} />
      </div>

      <div className="lab-detail" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={part?.id ?? "all"}
            initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.12 } }}
            transition={SPRING}
          >
            {part ? (
              <div className="lab-detail-grid">
                <div>
                  <h3>
                    {part.name} <StatusLabel status={part.status} />
                  </h3>
                  <p>{part.about}</p>
                  {part.caution ? <p className="run-note">{part.caution}</p> : null}
                </div>
                <div>
                  <span className="run-label">How it connects</span>
                  <ul className="panel-list">
                    {part.hookup.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  {partWires.length ? (
                    <ul className="run-chips">
                      {partWires.map((wire) => (
                        <li key={wire.id}>
                          <span className="lab-dot" style={{ background: WIRE_COLORS[wire.color] }} />
                          {wire.from} → {wire.to}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            ) : (
              <p className="lab-hint">Pick a part, on the board or in the list, to trace its wires and see where it sits on the habitat. Pick it again to see the whole board.</p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
