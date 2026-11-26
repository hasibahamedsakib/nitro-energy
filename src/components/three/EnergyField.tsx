"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/**
 * GPU particle field — thousands of "charged" sparks rising behind the can.
 * All motion happens in the vertex shader (one draw call, zero per-frame JS
 * allocations). Colour follows the active flavour via the --glow CSS variable.
 */

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uBoost;
  uniform vec2 uMouse;
  uniform float uPixelRatio;
  attribute float aScale;
  attribute float aSpeed;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float t = uTime * aSpeed * (1.0 + uBoost * 2.5);
    // rise and wrap vertically
    p.y = mod(p.y + t * 0.6 + 6.0, 12.0) - 6.0;
    // lateral flutter
    p.x += sin(t * 1.3 + aPhase) * 0.18;
    p.z += cos(t * 0.9 + aPhase) * 0.18;
    // mouse repulsion in screen-ish space
    vec2 d = p.xy - uMouse * vec2(7.0, 4.0);
    float f = smoothstep(2.2, 0.0, length(d));
    p.xy += normalize(d + 0.0001) * f * 0.9;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aScale * uPixelRatio * (34.0 / -mv.z) * (1.0 + uBoost);
    // fade top & bottom edges
    vAlpha = smoothstep(6.0, 3.5, abs(p.y)) * (0.35 + 0.65 * fract(aPhase * 7.13));
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float core = smoothstep(0.5, 0.0, d);
    float glow = pow(core, 3.0);
    vec3 col = mix(uColor, vec3(1.0), glow * 0.6);
    gl_FragColor = vec4(col, (core * 0.55 + glow) * vAlpha);
  }
`;

function readGlow(): THREE.Color {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--glow").trim();
  return new THREE.Color(raw || "#e0e600");
}

/** Seeded PRNG (mulberry32) — deterministic, so the field is pure & identical across renders. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildGeometry(count: number) {
  const rand = mulberry32(2002);
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const scale = new Float32Array(count);
  const speed = new Float32Array(count);
  const phase = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rand() - 0.5) * 16;
    pos[i * 3 + 1] = (rand() - 0.5) * 12;
    pos[i * 3 + 2] = (rand() - 0.5) * 6;
    scale[i] = rand() * 1.6 + 0.4;
    speed[i] = rand() * 0.6 + 0.25;
    phase[i] = rand() * Math.PI * 2;
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aScale", new THREE.BufferAttribute(scale, 1));
  g.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
  g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
  return g;
}

function Sparks({ count, boost }: { count: number; boost: React.MutableRefObject<number> }) {
  const points = useRef<THREE.Points>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();
  const mouse = useRef(new THREE.Vector2(9, 9));

  const geometry = useMemo(() => buildGeometry(count), [count]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBoost: { value: 0 },
      uMouse: { value: new THREE.Vector2(9, 9) },
      uColor: { value: new THREE.Color("#e0e600") },
      uPixelRatio: { value: Math.min(viewport.dpr, 2) },
    }),
    [viewport.dpr],
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouse.current.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      geometry.dispose();
    };
  }, [geometry]);

  const target = useRef(new THREE.Color());
  const frame = useRef(0);
  useFrame((state, delta) => {
    if (!mat.current) return;
    const u = mat.current.uniforms;
    u.uTime.value += delta;
    u.uBoost.value += (boost.current - u.uBoost.value) * 0.08;
    (u.uMouse.value as THREE.Vector2).lerp(mouse.current, 0.08);
    // follow the CSS theme colour (sampled every few frames to avoid style recalcs)
    if (frame.current++ % 8 === 0) target.current.copy(readGlow());
    (u.uColor.value as THREE.Color).lerp(target.current, 0.1);
    if (points.current) {
      points.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.05) * 0.2;
      points.current.position.x = (u.uMouse.value as THREE.Vector2).x * -0.25 * (viewport.width / 16);
    }
  });

  return (
    <points ref={points} geometry={geometry}>
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function EnergyField({ boost }: { boost: React.MutableRefObject<number> }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [count] = useState(() => {
    if (typeof window === "undefined") return 1200;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    return reduce ? 300 : small ? 700 : 1600;
  });

  // Stop rendering entirely when the stage is off-screen.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden="true">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 8], fov: 55 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      >
        <Sparks count={count} boost={boost} />
      </Canvas>
    </div>
  );
}
