import type * as ThreeNS from "three";
import { decodeCadPiece, parseCadPieceFile } from "./cad";

/**
 * Loads the CAD model (revision 13 shape: paneled lower floor, glazed greenhouse, stepped roof) into three layers,
 * the way the physical model comes apart.
 * Shared by the Habitat viewer and the agent walkthrough so both show the same model.
 *
 * CAD space: millimeters at 1:20, z up, x from the airlock end, y from the open front to the back wall.
 */

type Three = typeof ThreeNS;

const LAYER_FILES = {
  floor1: ["r13_floor1"],
  floor1Glass: ["r13_floor1_glass"],
  floor2: ["r13_floor2"],
  floor2Glass: ["r13_floor2_glass"],
  crown: ["r13_roof"],
  crownGlass: ["r13_roof_glass"],
} as const;

const GLASS_OPACITY = 0.38;
const GREENHOUSE_GLASS_OPACITY = 0.14; // the greenhouse glazing wraps the whole upper floor, so it stays faint

export interface HabitatModel {
  /** Add this to the scene. Its children are in CAD space. */
  root: ThreeNS.Group;
  floor2: ThreeNS.Group;
  crown: ThreeNS.Group;
  /** 0 hides a layer, 1 shows it. Floor 1 is always shown. */
  setLayerOpacity(layer: "floor2" | "crown", opacity: number): void;
  dispose(): void;
}

async function fetchPiece(name: string, signal: AbortSignal) {
  const response = await fetch(`/cad/${name}.json`, { signal });
  if (!response.ok) throw new Error(`CAD piece "${name}": HTTP ${response.status}`);
  const json: unknown = await response.json();
  return decodeCadPiece(parseCadPieceFile(json, name), name);
}

export async function loadHabitatModel(THREE: Three, signal: AbortSignal): Promise<HabitatModel> {
  // CAD is z-up; rotate into three's y-up world and center the 600 x 450 mm footprint.
  const root = new THREE.Group();
  root.rotation.x = -Math.PI / 2;
  root.position.set(-300, 0, 225);
  const floor2 = new THREE.Group();
  const crown = new THREE.Group();
  root.add(floor2, crown);

  const solid = () => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
  const materials = {
    floor1: solid(),
    floor2: solid(),
    crown: solid(),
    glass: new THREE.MeshStandardMaterial({ color: 0x9fd0ea, transparent: true, opacity: GLASS_OPACITY, flatShading: true, roughness: 0.3, side: THREE.DoubleSide, depthWrite: false }),
    floorGlass: new THREE.MeshStandardMaterial({ color: 0x9fd0ea, transparent: true, opacity: GREENHOUSE_GLASS_OPACITY, flatShading: true, roughness: 0.3, side: THREE.DoubleSide, depthWrite: false }),
    floor2Glass: new THREE.MeshStandardMaterial({ color: 0x9fd0ea, transparent: true, opacity: GREENHOUSE_GLASS_OPACITY, flatShading: true, roughness: 0.3, side: THREE.DoubleSide, depthWrite: false }),
  };
  const geometries: ThreeNS.BufferGeometry[] = [];

  const addPiece = async (name: string, parent: ThreeNS.Group, material: ThreeNS.Material) => {
    const piece = await fetchPiece(name, signal);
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

  const dispose = () => {
    geometries.forEach((geometry) => geometry.dispose());
    Object.values(materials).forEach((material) => material.dispose());
  };

  try {
    await Promise.all([
      ...LAYER_FILES.floor1.map((name) => addPiece(name, root, materials.floor1)),
      ...LAYER_FILES.floor1Glass.map((name) => addPiece(name, root, materials.floorGlass)),
      ...LAYER_FILES.floor2.map((name) => addPiece(name, floor2, materials.floor2)),
      ...LAYER_FILES.floor2Glass.map((name) => addPiece(name, floor2, materials.floor2Glass)),
      ...LAYER_FILES.crown.map((name) => addPiece(name, crown, materials.crown)),
      ...LAYER_FILES.crownGlass.map((name) => addPiece(name, crown, materials.glass)),
    ]);
  } catch (error) {
    dispose();
    throw error;
  }

  const fade = (material: ThreeNS.MeshStandardMaterial, opacity: number, full: number) => {
    material.opacity = opacity * full;
    material.transparent = full < 1 || opacity < 0.999;
  };

  return {
    root,
    floor2,
    crown,
    setLayerOpacity(layer, opacity) {
      const clamped = Math.min(1, Math.max(0, opacity));
      if (layer === "floor2") {
        fade(materials.floor2, clamped, 1);
        fade(materials.floor2Glass, clamped, GREENHOUSE_GLASS_OPACITY);
        floor2.visible = clamped > 0.02;
      } else {
        fade(materials.crown, clamped, 1);
        fade(materials.glass, clamped, GLASS_OPACITY);
        crown.visible = clamped > 0.02;
      }
    },
    dispose,
  };
}
