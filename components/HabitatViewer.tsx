"use client";

import { useEffect, useRef, useState } from "react";
import { decodeCadPiece, parseCadPieceFile } from "@/lib/cad";

/**
 * Interactive view of the real version 2 CAD (1:20 model, millimeters, z up).
 * Three layers, the same way the physical model comes apart:
 * floor 1 stays, floor 2 with the greenhouse lifts, the crown roof lifts higher.
 * three.js is loaded only when this component mounts, so other pages stay light.
 */

const LAYERS = {
  floor1: ["core", "back_slab", "back_content", "front_slab", "front_content"],
  floor2: ["roof_core", "roof_back", "roof_front", "deck", "greenhouse"],
  crown: ["crown"],
  crownGlass: ["crown_glass"],
} as const;

const FLOOR2_LIFT_MM = 230;
const CROWN_LIFT_MM = 430;
const FETCH_TIMEOUT_MS = 20_000;

type ViewerState = "loading" | "ready" | "failed";

async function fetchPiece(name: string, signal: AbortSignal) {
  const response = await fetch(`/cad/${name}.json`, { signal });
  if (!response.ok) throw new Error(`CAD piece "${name}": HTTP ${response.status}`);
  const json: unknown = await response.json();
  return decodeCadPiece(parseCadPieceFile(json, name), name);
}

export function HabitatViewer() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const liftTarget = useRef(0);
  const [state, setState] = useState<ViewerState>("loading");
  const [lifted, setLifted] = useState(false);

  useEffect(() => {
    liftTarget.current = lifted ? 1 : 0;
  }, [lifted]);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) return;

    const abort = new AbortController();
    const timeout = window.setTimeout(() => abort.abort(), FETCH_TIMEOUT_MS);
    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 1);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1.6, 10, 9000);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x70757f, 2.2));
      const sun = new THREE.DirectionalLight(0xffffff, 1.1);
      sun.position.set(-500, 900, 700);
      scene.add(sun);

      // CAD is z-up; rotate into three's y-up world and center the 600 x 450 footprint.
      const root = new THREE.Group();
      root.rotation.x = -Math.PI / 2;
      root.position.set(-300, 0, 225);
      scene.add(root);

      const solid = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
      const glass = new THREE.MeshStandardMaterial({ color: 0x9fd0ea, transparent: true, opacity: 0.38, flatShading: true, roughness: 0.3, side: THREE.DoubleSide, depthWrite: false });
      const geometries: import("three").BufferGeometry[] = [];

      const addPiece = async (name: string, parent: import("three").Group, material: import("three").Material) => {
        const piece = await fetchPiece(name, abort.signal);
        const colors = new Float32Array(piece.triangles * 9);
        const color = new THREE.Color();
        for (let t = 0; t < piece.triangles; t++) {
          color.setRGB(piece.triangleColors[t * 3] ?? 0, piece.triangleColors[t * 3 + 1] ?? 0, piece.triangleColors[t * 3 + 2] ?? 0, THREE.SRGBColorSpace);
          for (let v = 0; v < 3; v++) color.toArray(colors, t * 9 + v * 3);
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(piece.positions, 3));
        geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        geometries.push(geometry);
        parent.add(new THREE.Mesh(geometry, material));
      };

      const floor2 = new THREE.Group();
      const crown = new THREE.Group();
      root.add(floor2, crown);

      const resize = () => {
        const width = box.clientWidth;
        const height = box.clientHeight;
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };
      const observer = new ResizeObserver(resize);
      observer.observe(box);
      resize();

      let yaw = -0.6;
      let dragging = false;
      let lastX = 0;
      const onDown = (event: PointerEvent) => {
        dragging = true;
        lastX = event.clientX;
        canvas.setPointerCapture(event.pointerId);
      };
      const onMove = (event: PointerEvent) => {
        if (!dragging) return;
        yaw -= (event.clientX - lastX) * 0.008;
        lastX = event.clientX;
      };
      const onUp = () => {
        dragging = false;
      };
      canvas.addEventListener("pointerdown", onDown);
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerup", onUp);
      canvas.addEventListener("pointercancel", onUp);

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let lift = 0;
      let previous = performance.now();
      let frame = 0;
      const draw = (now: number) => {
        const dt = Math.min((now - previous) / 1000, 0.1);
        previous = now;
        if (!dragging && !reduceMotion) yaw += dt * 0.1;
        lift = reduceMotion ? liftTarget.current : lift + (liftTarget.current - lift) * Math.min(1, dt * 4);
        floor2.position.z = lift * FLOOR2_LIFT_MM;
        crown.position.z = lift * CROWN_LIFT_MM;
        const lookY = 150 + lift * 210;
        const radius = 1900 + lift * 800;
        const elevation = 0.6;
        camera.position.set(Math.sin(yaw) * Math.cos(elevation) * radius, lookY + Math.sin(elevation) * radius, Math.cos(yaw) * Math.cos(elevation) * radius);
        camera.lookAt(0, lookY, 0);
        renderer.render(scene, camera);
        frame = requestAnimationFrame(draw);
      };

      cleanup = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerup", onUp);
        canvas.removeEventListener("pointercancel", onUp);
        geometries.forEach((geometry) => geometry.dispose());
        solid.dispose();
        glass.dispose();
        renderer.dispose();
      };

      await Promise.all([
        ...LAYERS.floor1.map((name) => addPiece(name, root, solid)),
        ...LAYERS.floor2.map((name) => addPiece(name, floor2, solid)),
        ...LAYERS.crown.map((name) => addPiece(name, crown, solid)),
        ...LAYERS.crownGlass.map((name) => addPiece(name, crown, glass)),
      ]);
      if (disposed) {
        cleanup();
        return;
      }
      frame = requestAnimationFrame(draw);
      setState("ready");
    })()
      .catch((error: unknown) => {
        // Fail loud in the console, and tell the visitor where the same information is.
        if (!disposed) {
          console.error("Habitat viewer failed", error);
          setState("failed");
        }
      })
      .finally(() => window.clearTimeout(timeout));

    return () => {
      disposed = true;
      abort.abort();
      window.clearTimeout(timeout);
      cleanup?.();
    };
  }, []);

  return (
    <figure className="viewer">
      <div ref={boxRef} className="viewer-box">
        <canvas ref={canvasRef} aria-label="3D view of the version 2 CAD model. Drag to turn it." />
        {state === "loading" ? <p className="viewer-msg">Loading the CAD model…</p> : null}
        {state === "failed" ? <p className="viewer-msg">The 3D view could not start in this browser. The floor plans below show the same model.</p> : null}
      </div>
      <figcaption>
        <button type="button" className="button" onClick={() => setLifted((value) => !value)} aria-pressed={lifted} disabled={state !== "ready"}>
          {lifted ? "Put the floors back" : "Lift the floors apart"}
        </button>
        <span>The real version 2 CAD (design of November 16). Drag to turn it.</span>
      </figcaption>
    </figure>
  );
}
