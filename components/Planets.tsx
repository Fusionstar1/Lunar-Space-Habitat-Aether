"use client";

import { useEffect, useRef } from "react";

/**
 * The five planets behind the home map: Earth, Jupiter, Saturn, Uranus and Neptune.
 * Each is a textured sphere drawn with three.js and lit from the sun medallion at the top of the map,
 * so it has a lit edge and a soft gray night side that keeps some of the planet's color.
 * They turn very slowly (one turn in about nine minutes); the scene redraws ten times a second, which is
 * plenty at that speed, and stops while the tab is hidden. With reduced motion it is drawn once and stays still.
 * Surface maps: Solar System Scope (CC BY 4.0). Positions are map units (1480 x 832), not to scale.
 */

const MAP = { width: 1480, height: 832 } as const;
const SUN = { x: 740, y: 106 } as const;
const TURN_SECONDS = 540;
const FRAME_MS = 100;

interface Planet {
  name: string;
  texture: string;
  clouds?: string;
  x: number;
  y: number;
  radius: number;
  /** how far behind the planet the light sits; more negative = more of it in shadow */
  lightZ: number;
  tilt: number; // degrees, toward the viewer
  roll: number; // degrees, in the picture plane
  spin: number; // starting turn, degrees
  exposure: number;
  night: number;
  atmosphere?: readonly [number, number, number, number]; // r, g, b, strength
  ring?: readonly [number, number]; // inner and outer radius, in planet radii
  /** keeps the planet at this edge of the window when the window is wider than the map */
  edge?: "left" | "right";
}

const PLANETS: readonly Planet[] = [
  { name: "earth", texture: "earth.jpg", clouds: "earth-clouds.jpg", x: -20, y: 615, radius: 165, lightZ: -0.6, tilt: -12, roll: 0, spin: -95, exposure: 0.88, night: 0.06, atmosphere: [0.35, 0.6, 1.0, 1.1], edge: "left" },
  { name: "jupiter", texture: "jupiter.jpg", x: 1010, y: 96, radius: 38, lightZ: -0.9, tilt: -4, roll: -8, spin: 40, exposure: 0.85, night: 0.16 },
  { name: "saturn", texture: "saturn.jpg", x: 1452, y: 742, radius: 56, lightZ: -0.7, tilt: -24, roll: -16, spin: 0, exposure: 0.85, night: 0.16, ring: [1.24, 2.27], edge: "right" },
  { name: "uranus", texture: "uranus.jpg", x: 585, y: 160, radius: 26, lightZ: -0.8, tilt: -60, roll: 70, spin: 0, exposure: 0.9, night: 0.16, atmosphere: [0.6, 0.95, 1.0, 0.7] },
  { name: "neptune", texture: "neptune.jpg", x: 1380, y: 330, radius: 56, lightZ: -0.2, tilt: 0, roll: 0, spin: 120, exposure: 1, night: 0.16, atmosphere: [0.35, 0.55, 1.0, 0.9] }, // kept clear of the right edge, where the Coming soon / Team tabs sit
];

const VERTEX = /* glsl */ `
  varying vec2 vUv; varying vec3 vNormal; varying vec3 vWorld;
  void main() { vUv = uv; vNormal = normalize(mat3(modelMatrix) * normal); vec4 world = modelMatrix * vec4(position, 1.0); vWorld = world.xyz; gl_Position = projectionMatrix * viewMatrix * world; }`;

/** Soft, painted-looking shading: light wraps past the edge, and the night side is a tinted gray, not black. */
const PLANET_FRAGMENT = /* glsl */ `
  uniform sampler2D map; uniform sampler2D clouds; uniform float hasClouds; uniform vec3 light; uniform float exposure; uniform float night; uniform vec4 atmosphere;
  varying vec2 vUv; varying vec3 vNormal;
  void main() {
    vec3 base = texture2D(map, vUv).rgb;
    float cloud = texture2D(clouds, vec2(vUv.x + 0.024, vUv.y)).r * hasClouds;
    base = mix(base, vec3(0.85), cloud * 0.9);
    vec3 n = normalize(vNormal);
    float ndl = dot(n, light), mu = clamp(n.z, 0.0, 1.0);
    float s = clamp((ndl + 0.45) / 1.45, 0.0, 1.0);
    float lit = s * s * (3.0 - 2.0 * s) * (0.6 + 0.4 * pow(mu, 0.45));
    float gray = dot(base, vec3(0.2126, 0.7152, 0.0722));
    vec3 dark = (base * 0.6 + gray * 0.4) * night * vec3(0.92, 0.95, 1.08);
    vec3 color = mix(dark, base, lit);
    color += pow(1.0 - mu, 3.0) * clamp(ndl + 0.25, 0.0, 1.25) * atmosphere.rgb * atmosphere.a;
    gl_FragColor = vec4(color * exposure, 1.0);
    #include <colorspace_fragment>
  }`;

/** Saturn's rings: the ring picture runs from the inner edge to the outer edge; the planet's shadow falls across them. */
const RING_FRAGMENT = /* glsl */ `
  uniform sampler2D map; uniform vec3 light; uniform vec3 center; uniform float radius; uniform vec2 span; uniform float exposure;
  varying vec3 vWorld; varying vec2 vUv;
  void main() {
    vec3 p = (vWorld - center) / radius;
    vec4 ring = texture2D(map, vec2(clamp((vUv.x - span.x) / (span.y - span.x), 0.0, 1.0), 0.5));
    float b = dot(p, light), disc = b * b - (dot(p, p) - 1.0);
    float shadow = (disc > 0.0 && (-b + sqrt(disc)) > 0.0) ? 0.22 : 0.92;
    gl_FragColor = vec4(ring.rgb * shadow * exposure, ring.a);
    #include <colorspace_fragment>
  }`;

export function Planets() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let stopped = false;
    let cleanup = () => {};

    void (async () => {
      const THREE = await import("three");
      if (stopped) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      } catch {
        return; // no WebGL: the page simply has no planets
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      // the camera sees the map in its own units, with y pointing down like the page
      const camera = new THREE.OrthographicCamera(0, MAP.width, 0, -MAP.height, -2000, 2000);
      const scene = new THREE.Scene();
      const loader = new THREE.TextureLoader();
      const load = (file: string, color = true) => {
        const texture = loader.load(`/assets/planets/${file}`, () => draw());
        if (color) texture.colorSpace = THREE.SRGBColorSpace;
        texture.wrapS = THREE.RepeatWrapping;
        texture.anisotropy = 4;
        return texture;
      };
      const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
      blank.needsUpdate = true;
      const sphere = new THREE.SphereGeometry(1, 96, 64);
      const globes: InstanceType<typeof THREE.Mesh>[] = [];
      // planets pinned to a side of the window, with the ring's own record of where its planet is
      const pinned: { planet: Planet; group: InstanceType<typeof THREE.Group>; center?: InstanceType<typeof THREE.Vector3> }[] = [];

      for (const planet of PLANETS) {
        // light points from the planet toward the sun medallion, pushed behind the planet by lightZ
        const light = new THREE.Vector3(SUN.x - planet.x, -(SUN.y - planet.y), 0).normalize().setZ(planet.lightZ).normalize();
        const group = new THREE.Group();
        group.position.set(planet.x, -planet.y, 0);
        group.rotation.set(THREE.MathUtils.degToRad(-planet.tilt), 0, THREE.MathUtils.degToRad(planet.roll));
        const globe = new THREE.Mesh(
          sphere,
          new THREE.ShaderMaterial({
            vertexShader: VERTEX,
            fragmentShader: PLANET_FRAGMENT,
            uniforms: {
              map: { value: load(planet.texture) },
              clouds: { value: planet.clouds ? load(planet.clouds, false) : blank },
              hasClouds: { value: planet.clouds ? 1 : 0 },
              light: { value: light },
              exposure: { value: planet.exposure },
              night: { value: planet.night },
              atmosphere: { value: new THREE.Vector4(...(planet.atmosphere ?? [0, 0, 0, 0])) },
            },
          }),
        );
        globe.scale.setScalar(planet.radius);
        globe.rotation.y = THREE.MathUtils.degToRad(planet.spin);
        group.add(globe);
        globes.push(globe);
        if (planet.ring) {
          const [inner, outer] = planet.ring;
          const center = new THREE.Vector3(planet.x, -planet.y, 0);
          const geometry = new THREE.RingGeometry(inner, outer, 128, 1);
          // give every ring point its distance from the middle as u, so the picture maps from inner to outer edge
          const position = geometry.attributes.position!;
          const uv = geometry.attributes.uv!;
          for (let i = 0; i < position.count; i++) uv.setXY(i, Math.hypot(position.getX(i), position.getY(i)), 0.5);
          const ring = new THREE.Mesh(
            geometry,
            new THREE.ShaderMaterial({
              vertexShader: VERTEX,
              fragmentShader: RING_FRAGMENT,
              transparent: true,
              depthWrite: false,
              side: THREE.DoubleSide,
              uniforms: { map: { value: load("saturn-ring.png") }, light: { value: light }, center: { value: center }, radius: { value: planet.radius }, span: { value: new THREE.Vector2(inner, outer) }, exposure: { value: planet.exposure } },
            }),
          );
          ring.rotation.x = Math.PI / 2; // lie in the planet's equator
          ring.scale.setScalar(planet.radius);
          group.add(ring);
          if (planet.edge) pinned.push({ planet, group, center });
        } else if (planet.edge) {
          pinned.push({ planet, group });
        }
        scene.add(group);
      }

      function draw() {
        if (!stopped) renderer.render(scene, camera);
      }
      const resize = () => {
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
        // The canvas spans the whole window while the map keeps its shape, so on a window wider than the map
        // the camera shows extra sky on both sides, and the planets at the edges move out with the window edge.
        const mapWidth = canvas.parentElement?.clientWidth || canvas.clientWidth;
        const extra = Math.max(0, ((canvas.clientWidth / mapWidth - 1) * MAP.width) / 2);
        camera.left = -extra;
        camera.right = MAP.width + extra;
        camera.updateProjectionMatrix();
        for (const { planet, group, center } of pinned) {
          group.position.x = planet.x + (planet.edge === "left" ? -extra : extra);
          center?.setX(group.position.x);
        }
        draw();
      };
      const observer = new ResizeObserver(resize);
      observer.observe(canvas);
      resize();

      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let last = performance.now();
      const timer = still
        ? undefined
        : window.setInterval(() => {
            const now = performance.now();
            const dt = Math.min(1, (now - last) / 1000);
            last = now;
            if (document.hidden) return;
            for (const globe of globes) globe.rotation.y += (dt / TURN_SECONDS) * Math.PI * 2;
            draw();
          }, FRAME_MS);

      cleanup = () => {
        window.clearInterval(timer);
        observer.disconnect();
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            const material = object.material as InstanceType<typeof THREE.ShaderMaterial>;
            for (const uniform of Object.values(material.uniforms)) if (uniform.value instanceof THREE.Texture) uniform.value.dispose();
            material.dispose();
          }
        });
        sphere.dispose();
        renderer.dispose();
      };
    })();

    return () => {
      stopped = true;
      cleanup();
    };
  }, []);

  return <canvas ref={canvasRef} className="dm-planets" aria-hidden="true" />;
}
