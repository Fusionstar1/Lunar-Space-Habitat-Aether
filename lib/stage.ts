import type * as ThreeNS from "three";
import { loadHabitatModel, type HabitatModel } from "./habitatModel";

/**
 * The shared 3D stage: renderer, lights, the habitat model, an orbit camera the visitor
 * can turn in any direction and zoom, picking, and plan-to-screen projection for labels.
 * The Habitat explorer and the agent walkthrough both sit on top of it.
 *
 * Plan space: meters, x from the airlock end, y from the back wall to the open front.
 * CAD space: millimeters at 1:20, z up, y from the open front to the back wall.
 */

type Three = typeof ThreeNS;

export const MM_PER_M = 50;
export const PLAN_WIDTH_M = 12;
export const PLAN_DEPTH_M = 9;
export const FLOOR_TOP_MM = { 1: 5, 2: 145 } as const;
export const WALL_MM = 135;

/**
 * Camera and layer motion use a spring, not a timed ease: quick to start, a soft landing,
 * settled in about a third of a second. Semi-implicit Euler is stable at these values for dt <= 0.1 s.
 */
const SPRING_STIFFNESS = 210;
const SPRING_DAMPING = 26;
class Spring {
  velocity = 0;
  constructor(public value: number) {}
  step(target: number, dt: number, calm: boolean): number {
    if (calm) {
      this.value = target;
      this.velocity = 0;
      return this.value;
    }
    // Two sub-steps keep it stable when a frame is long.
    const h = dt / 2;
    for (let i = 0; i < 2; i++) {
      this.velocity += (SPRING_STIFFNESS * (target - this.value) - SPRING_DAMPING * this.velocity) * h;
      this.value += this.velocity * h;
    }
    return this.value;
  }
}

const MIN_PITCH = -1.35;
const MAX_PITCH = 1.5;
/** how far any part of the model (lifted roof included) can be from the point the camera looks at */
const MODEL_REACH_MM = 950;
const MIN_ZOOM = 0.35;
const MAX_ZOOM = 2.4;
const CLICK_SLOP_PX = 6;

export interface StageView {
  /** camera angles in radians; the visitor's drag changes these directly */
  yaw: number;
  pitch: number;
  /** where the camera is asked to look (plan meters and height in mm) and from how far */
  focus: { x: number; y: number; z: number };
  distance: number;
  /** visitor zoom on top of `distance`; below 1 is closer */
  zoom: number;
  autoRotate: boolean;
  /** how far each layer is lifted (mm) and how visible it is (0..1) */
  floor2Lift: number;
  crownLift: number;
  floor2Opacity: number;
  crownOpacity: number;
}

export interface PlanHit {
  floor: 1 | 2;
  x: number;
  y: number;
}

export interface ScreenPoint {
  left: number;
  top: number;
  visible: boolean;
}

export interface Stage {
  THREE: Three;
  scene: ThreeNS.Scene;
  model: HabitatModel;
  sky: ThreeNS.HemisphereLight;
  sun: ThreeNS.DirectionalLight;
  /** Set the wanted values here; the stage eases toward them every frame. */
  view: StageView;
  /** Current eased lifts, for anything that must ride with a floor. */
  current: { floor2Lift: number; crownLift: number; floor2Opacity: number; crownOpacity: number };
  /** Called every drawn frame before rendering. `calm` is true when the visitor asked for reduced motion. */
  onFrame: ((dt: number, clock: number, calm: boolean) => void) | null;
  /** Called for a click or tap that was not a drag. */
  onClick: ((hit: PlanHit | null) => void) | null;
  /** Called when the pointer moves over the model without dragging. */
  onHover: ((hit: PlanHit | null) => void) | null;
  /** Called once when the visitor first drags or zooms. */
  onInteract: (() => void) | null;
  toCad(x: number, y: number, zMm: number): [number, number, number];
  project(x: number, y: number, zMm: number): ScreenPoint;
  zoomBy(factor: number): void;
  dispose(): void;
}

export async function createStage(THREE: Three, canvas: HTMLCanvasElement, signal: AbortSignal): Promise<Stage> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); // transparent, so the sky shows behind the model
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1.4, 10, 14000);
  const sky = new THREE.HemisphereLight(0xffffff, 0x70757f, 2.2);
  const sun = new THREE.DirectionalLight(0xffffff, 1.1);
  sun.position.set(-500, 900, 700);
  scene.add(sky, sun);

  let model: HabitatModel;
  try {
    model = await loadHabitatModel(THREE, signal);
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  scene.add(model.root);
  model.root.updateMatrixWorld(true);

  const view: StageView = {
    yaw: -0.6,
    pitch: 0.6,
    focus: { x: PLAN_WIDTH_M / 2, y: PLAN_DEPTH_M / 2, z: 150 },
    distance: 1900,
    zoom: 1,
    autoRotate: true,
    floor2Lift: 0,
    crownLift: 0,
    floor2Opacity: 1,
    crownOpacity: 1,
  };
  const current = { floor2Lift: 0, crownLift: 0, floor2Opacity: 1, crownOpacity: 1 };

  const toCad = (x: number, y: number, zMm: number): [number, number, number] => [x * MM_PER_M, (PLAN_DEPTH_M - y) * MM_PER_M, zMm];

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  let onScreen = true;
  const visibility = new IntersectionObserver((entries) => {
    onScreen = entries[0]?.isIntersecting ?? true;
  });
  visibility.observe(canvas);

  // Picking: a ray from the pointer, tested in CAD space against the floor planes.
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const inverse = new THREE.Matrix4();
  const localRay = new THREE.Ray();
  const hitPoint = new THREE.Vector3();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const pick = (clientX: number, clientY: number): PlanHit | null => {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    pointer.set(((clientX - bounds.left) / bounds.width) * 2 - 1, -((clientY - bounds.top) / bounds.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    inverse.copy(model.root.matrixWorld).invert();
    localRay.copy(raycaster.ray).applyMatrix4(inverse);
    const floors = current.floor2Opacity > 0.5 ? ([2, 1] as const) : ([1] as const);
    let best: (PlanHit & { distance: number }) | null = null;
    for (const floor of floors) {
      plane.constant = -(FLOOR_TOP_MM[floor] + (floor === 2 ? current.floor2Lift : 0));
      if (!localRay.intersectPlane(plane, hitPoint)) continue;
      const x = hitPoint.x / MM_PER_M;
      const y = PLAN_DEPTH_M - hitPoint.y / MM_PER_M;
      if (x < 0 || x > PLAN_WIDTH_M || y < 0 || y > PLAN_DEPTH_M) continue;
      const distance = localRay.origin.distanceTo(hitPoint);
      if (!best || distance < best.distance) best = { floor, x, y, distance };
    }
    return best ? { floor: best.floor, x: best.x, y: best.y } : null;
  };

  // Orbit: one pointer turns, two pointers pinch to zoom, ctrl/cmd + wheel (trackpad pinch) zooms.
  const pointers = new Map<number, { x: number; y: number }>();
  let moved = 0;
  let pinchStart = 0;
  let interacted = false;
  const noteInteraction = () => {
    view.autoRotate = false;
    if (!interacted) {
      interacted = true;
      stage.onInteract?.();
    }
  };
  const zoomBy = (factor: number) => {
    view.zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, view.zoom * factor));
  };
  const pinchSpan = () => {
    const [a, b] = [...pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  const onDown = (event: PointerEvent) => {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
    if (pointers.size === 1) moved = 0;
    if (pointers.size === 2) pinchStart = pinchSpan();
  };
  const onMove = (event: PointerEvent) => {
    const last = pointers.get(event.pointerId);
    if (!last) {
      stage.onHover?.(pick(event.clientX, event.clientY));
      return;
    }
    const dx = event.clientX - last.x;
    const dy = event.clientY - last.y;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const span = pinchSpan();
      if (pinchStart > 0 && span > 0) zoomBy(pinchStart / span);
      pinchStart = span;
      moved = CLICK_SLOP_PX + 1;
      noteInteraction();
      return;
    }
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved <= CLICK_SLOP_PX) return;
    view.yaw -= dx * 0.008;
    view.pitch = Math.min(MAX_PITCH, Math.max(MIN_PITCH, view.pitch + dy * 0.006));
    noteInteraction();
  };
  const onUp = (event: PointerEvent) => {
    const wasDown = pointers.delete(event.pointerId);
    if (wasDown && pointers.size === 0 && moved <= CLICK_SLOP_PX && event.type === "pointerup") {
      stage.onClick?.(pick(event.clientX, event.clientY));
    }
  };
  const onLeave = () => stage.onHover?.(null);
  const onWheel = (event: WheelEvent) => {
    if (!event.ctrlKey && !event.metaKey) return; // plain scrolling still scrolls the page
    event.preventDefault();
    zoomBy(Math.exp(event.deltaY * 0.01));
    noteInteraction();
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("wheel", onWheel, { passive: false });

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const target = new THREE.Vector3(0, 150, 0);
  const wanted = new THREE.Vector3();
  const projected = new THREE.Vector3();
  const springs = {
    x: new Spring(0),
    y: new Spring(150),
    z: new Spring(0),
    distance: new Spring(view.distance),
    floor2Lift: new Spring(0),
    crownLift: new Spring(0),
  };
  let previous = performance.now();
  let clock = 0;
  let frame = 0;

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const dt = Math.min((now - previous) / 1000, 0.1);
    previous = now;
    if (!onScreen || document.hidden) return;
    const calm = still.matches;
    clock += dt;
    const fade = calm ? 1 : Math.min(1, dt * 9); // opacity must not overshoot, so it eases instead of springing

    current.floor2Lift = springs.floor2Lift.step(view.floor2Lift, dt, calm);
    current.crownLift = springs.crownLift.step(view.crownLift, dt, calm);
    current.floor2Opacity += (view.floor2Opacity - current.floor2Opacity) * fade;
    current.crownOpacity += (view.crownOpacity - current.crownOpacity) * fade;
    model.floor2.position.z = current.floor2Lift;
    model.crown.position.z = current.crownLift;
    model.setLayerOpacity("floor2", current.floor2Opacity);
    model.setLayerOpacity("crown", current.crownOpacity);

    const [cx, cy, cz] = toCad(view.focus.x, view.focus.y, view.focus.z);
    wanted.set(cx - 300, cz, -cy + 225);
    target.set(springs.x.step(wanted.x, dt, calm), springs.y.step(wanted.y, dt, calm), springs.z.step(wanted.z, dt, calm));
    const distance = Math.max(200, springs.distance.step(view.distance * view.zoom, dt, calm));
    if (view.autoRotate && pointers.size === 0 && !calm) view.yaw += dt * 0.14;
    const flat = Math.cos(view.pitch) * distance;
    camera.position.set(target.x + Math.sin(view.yaw) * flat, target.y + Math.sin(view.pitch) * distance, target.z + Math.cos(view.yaw) * flat);
    // Fit the depth range tightly round the model for this distance. With a fixed wide range (10 to 14000) the
    // depth buffer could not tell close surfaces apart from far away, so walls flickered as the model turned.
    camera.near = Math.max(5, distance - MODEL_REACH_MM);
    camera.far = distance + MODEL_REACH_MM * 1.6;
    camera.updateProjectionMatrix();
    camera.lookAt(target);
    camera.updateMatrixWorld();

    stage.onFrame?.(dt, clock, calm);
    renderer.render(scene, camera);
  };

  const stage: Stage = {
    THREE,
    scene,
    model,
    sky,
    sun,
    view,
    current,
    onFrame: null,
    onClick: null,
    onHover: null,
    onInteract: null,
    toCad,
    project(x, y, zMm) {
      projected.set(...toCad(x, y, zMm)).applyMatrix4(model.root.matrixWorld).project(camera);
      return {
        left: (projected.x * 0.5 + 0.5) * canvas.clientWidth,
        top: (-projected.y * 0.5 + 0.5) * canvas.clientHeight,
        visible: projected.z > -1 && projected.z < 1 && Math.abs(projected.x) < 1.05 && Math.abs(projected.y) < 1.05,
      };
    },
    zoomBy(factor) {
      zoomBy(factor);
      noteInteraction();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
      model.dispose();
      renderer.dispose();
    },
  };
  frame = requestAnimationFrame(draw);
  return stage;
}

/** A translucent floor patch plus a wall-height outline, used to mark a room on the model. */
export function createRoomMarker(stage: Stage, color: number, maxRects: number) {
  const { THREE } = stage;
  const fillGeometry = new THREE.PlaneGeometry(1, 1);
  const boxGeometry = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
  const fillMaterial = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3, depthTest: false, side: THREE.DoubleSide });
  const lineMaterial = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95, depthTest: false });
  const group = new THREE.Group();
  const parts = Array.from({ length: maxRects }, () => {
    const fill = new THREE.Mesh(fillGeometry, fillMaterial);
    const outline = new THREE.LineSegments(boxGeometry, lineMaterial);
    fill.renderOrder = 3;
    outline.renderOrder = 4;
    group.add(fill, outline);
    return { fill, outline };
  });
  group.visible = false;
  stage.model.root.add(group);
  return {
    /** Show the marker over these plan rectangles on a floor, or hide it with null. */
    show(room: { floor: 1 | 2; rects: readonly { x0: number; x1: number; y0: number; y1: number }[] } | null, opacity = 0.3) {
      group.visible = room !== null;
      if (!room) return;
      fillMaterial.opacity = opacity;
      const lift = room.floor === 2 ? stage.current.floor2Lift : 0;
      const base = FLOOR_TOP_MM[room.floor] + lift;
      parts.forEach((part, i) => {
        const rect = room.rects[i];
        part.fill.visible = part.outline.visible = rect !== undefined;
        if (!rect) return;
        const [cx, cy] = stage.toCad((rect.x0 + rect.x1) / 2, (rect.y0 + rect.y1) / 2, 0);
        const width = (rect.x1 - rect.x0) * MM_PER_M;
        const depth = (rect.y1 - rect.y0) * MM_PER_M;
        part.fill.position.set(cx, cy, base + 2);
        part.fill.scale.set(width, depth, 1);
        part.outline.position.set(cx, cy, base + WALL_MM / 2);
        part.outline.scale.set(width, depth, WALL_MM);
      });
    },
    dispose() {
      group.removeFromParent();
      fillGeometry.dispose();
      boxGeometry.dispose();
      fillMaterial.dispose();
      lineMaterial.dispose();
    },
  };
}

/**
 * Positions floating labels and hides the ones that would sit on top of an earlier one.
 * Pass the labels most worth keeping first. Hidden rooms are still clickable on the model,
 * and zooming in spreads the labels out so they come back.
 */
const labelSizes = new WeakMap<HTMLElement, { width: number; height: number }>();
export function placeLabels(labels: readonly { element: HTMLElement; point: ScreenPoint | null }[]) {
  const placed: { left: number; top: number; right: number; bottom: number }[] = [];
  for (const { element, point } of labels) {
    if (!point || !point.visible) {
      element.style.visibility = "hidden";
      continue;
    }
    let size = labelSizes.get(element);
    if (!size || size.width === 0) {
      size = { width: element.offsetWidth, height: element.offsetHeight };
      labelSizes.set(element, size);
    }
    const box = { left: point.left - size.width / 2, right: point.left + size.width / 2, top: point.top - size.height / 2, bottom: point.top + size.height / 2 };
    const clash = placed.some((other) => box.left < other.right + 2 && box.right > other.left - 2 && box.top < other.bottom + 2 && box.bottom > other.top - 2);
    if (clash) {
      element.style.visibility = "hidden";
      continue;
    }
    placed.push(box);
    element.style.visibility = "visible";
    element.style.transform = `translate(-50%, -50%) translate(${point.left.toFixed(1)}px, ${point.top.toFixed(1)}px)`;
  }
}
