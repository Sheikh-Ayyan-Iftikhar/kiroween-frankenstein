"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useMansion } from "@/lib/mansion-store";
import { GHOST_ASSETS } from "@/lib/horror-assets";

type Variant = "entry" | "journey" | "meeting";

/* ------------------------------------------------------------------ */
/* Procedural textures — no external art files, everything is drawn.   */
/* ------------------------------------------------------------------ */

function canvas2d(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext("2d")! };
}

function toTexture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function bloodTexture() {
  const { c, ctx } = canvas2d(512, 512);
  ctx.clearRect(0, 0, 512, 512);
  for (let i = 0; i < 34; i++) {
    const x = 40 + Math.random() * 432;
    const y = 40 + Math.random() * 432;
    const r = 6 + Math.random() * 42;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${90 + Math.random() * 60}, 12, 22, 0.9)`);
    g.addColorStop(0.6, "rgba(80, 10, 18, 0.55)");
    g.addColorStop(1, "rgba(40, 4, 8, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.5 + Math.random() * 0.7), Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 12; i++) {
    const x = 20 + Math.random() * 470;
    ctx.strokeStyle = `rgba(70, 8, 14, ${0.5 + Math.random() * 0.4})`;
    ctx.lineWidth = 2 + Math.random() * 5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 10, 80, x - 10, 160, x + 4, 220 + Math.random() * 120);
    ctx.stroke();
  }
  return toTexture(c);
}

function portraitTexture(terror: boolean) {
  const { c, ctx } = canvas2d(256, 340);
  const bg = ctx.createLinearGradient(0, 0, 0, 340);
  bg.addColorStop(0, "#171116");
  bg.addColorStop(1, "#080609");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 340);
  const vign = ctx.createRadialGradient(128, 150, 20, 128, 150, 190);
  vign.addColorStop(0, "rgba(80, 60, 50, 0.35)");
  vign.addColorStop(1, "rgba(0, 0, 0, 0.75)");
  ctx.fillStyle = vign;
  ctx.fillRect(0, 0, 256, 340);

  // shoulders
  ctx.fillStyle = "#191216";
  ctx.beginPath();
  ctx.ellipse(128, 330, 120, 90, 0, 0, Math.PI * 2);
  ctx.fill();
  // collar
  ctx.fillStyle = "#3a2226";
  ctx.beginPath();
  ctx.moveTo(92, 268);
  ctx.lineTo(128, 300);
  ctx.lineTo(164, 268);
  ctx.lineTo(150, 250);
  ctx.lineTo(128, 268);
  ctx.lineTo(106, 250);
  ctx.closePath();
  ctx.fill();

  // face
  ctx.fillStyle = terror ? "#7a746f" : "#c0b0a0";
  ctx.beginPath();
  ctx.ellipse(128, 150, 60, 82, 0, 0, Math.PI * 2);
  ctx.fill();
  // shading
  const shade = ctx.createLinearGradient(60, 70, 200, 250);
  shade.addColorStop(0, "rgba(255,255,255,0.12)");
  shade.addColorStop(0.5, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.ellipse(128, 150, 60, 82, 0, 0, Math.PI * 2);
  ctx.fill();

  // hair
  ctx.fillStyle = "#120d10";
  ctx.beginPath();
  ctx.ellipse(128, 84, 66, 40, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(72, 130, 18, 60, -0.3, 0, Math.PI * 2);
  ctx.ellipse(184, 130, 18, 60, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // eyes
  ctx.fillStyle = terror ? "#020103" : "#0a0709";
  ctx.beginPath();
  ctx.ellipse(100, 138, terror ? 20 : 17, terror ? 15 : 12, 0, 0, Math.PI * 2);
  ctx.ellipse(156, 138, terror ? 20 : 17, terror ? 15 : 12, 0, 0, Math.PI * 2);
  ctx.fill();
  if (terror) {
    const eg = ctx.createRadialGradient(100, 138, 0, 100, 138, 8);
    eg.addColorStop(0, "#fff0f0");
    eg.addColorStop(0.35, "#ff2d42");
    eg.addColorStop(1, "#4a0008");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(100, 138, 5.5, 0, Math.PI * 2);
    ctx.arc(156, 138, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#120004";
    ctx.beginPath();
    ctx.arc(100, 138, 1.8, 0, Math.PI * 2);
    ctx.arc(156, 138, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(120, 10, 20, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(76, 150); ctx.lineTo(84, 158); ctx.lineTo(78, 170);
    ctx.moveTo(180, 150); ctx.lineTo(172, 158); ctx.lineTo(178, 170);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#d8cfc2";
    ctx.beginPath();
    ctx.arc(100, 138, 2.5, 0, Math.PI * 2);
    ctx.arc(156, 138, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // nose
  ctx.strokeStyle = "rgba(40, 25, 24, 0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(128, 150);
  ctx.lineTo(122, 186);
  ctx.lineTo(134, 188);
  ctx.stroke();

  // mouth
  if (terror) {
    ctx.fillStyle = "#080205";
    ctx.beginPath();
    ctx.ellipse(128, 224, 40, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#5a121a";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(128, 224, 40, 24, 0, 0, Math.PI);
    ctx.stroke();
    ctx.fillStyle = "#e5dac8";
    for (let i = 0; i < 9; i++) {
      const x = 92 + i * 8;
      const h = i % 2 === 0 ? 18 : 14;
      ctx.beginPath();
      ctx.moveTo(x, 210);
      ctx.lineTo(x + 4, 210 + h);
      ctx.lineTo(x + 8, 210);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 7; i++) {
      const x = 98 + i * 9;
      ctx.beginPath();
      ctx.moveTo(x, 238);
      ctx.lineTo(x + 4, 224);
      ctx.lineTo(x + 8, 238);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(143, 29, 44, 0.9)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(104, 236); ctx.quadraticCurveTo(102, 256, 106, 276); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(152, 236); ctx.quadraticCurveTo(154, 254, 150, 272); ctx.stroke();
  } else {
    ctx.strokeStyle = "rgba(70, 35, 38, 0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(108, 220);
    ctx.quadraticCurveTo(128, 230, 148, 220);
    ctx.stroke();
  }

  // cracks
  ctx.strokeStyle = terror ? "rgba(40, 8, 12, 0.8)" : "rgba(20, 12, 14, 0.7)";
  ctx.lineWidth = 1.2;
  for (let i = 0; i < (terror ? 14 : 8); i++) {
    let x = 20 + Math.random() * 216;
    let y = 20 + Math.random() * 300;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < 4; j++) {
      x += (Math.random() - 0.5) * 26;
      y += (Math.random() - 0.5) * 26;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  if (terror) {
    ctx.strokeStyle = "rgba(120, 16, 28, 0.85)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    [[78, 150, 74, 182], [162, 150, 166, 180], [120, 252, 118, 286]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1+x2)/2+4, (y1+y2)/2, x2, y2); ctx.stroke();
    });
  }
  return toTexture(c);
}

function glowTexture(color: string) {
  const { c, ctx } = canvas2d(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, color);
  g.addColorStop(0.35, `${color}88`);
  g.addColorStop(1, `${color}00`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return toTexture(c);
}

function skyTexture() {
  const { c, ctx } = canvas2d(8, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#101a2e");
  g.addColorStop(0.45, "#080c16");
  g.addColorStop(1, "#05060a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 8, 256);
  return toTexture(c);
}

function useDust(count: number, spread: number, height: number) {
  return useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spread;
      positions[i * 3 + 1] = Math.random() * height + 0.2;
      positions[i * 3 + 2] = -Math.random() * 76;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count, spread, height]);
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

function Sky() {
  const t = useMemo(skyTexture, []);
  return (
    <mesh scale={[140, 140, 140]}>
      <sphereGeometry args={[1, 24, 16]} />
      <meshBasicMaterial map={t} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  );
}

function Moon() {
  const glow = useMemo(() => glowTexture("#b9cdf0"), []);
  return (
    <group position={[18, 24, -46]}>
      <mesh>
        <sphereGeometry args={[3.6, 24, 24]} />
        <meshBasicMaterial color="#e6eefc" />
      </mesh>
      <sprite scale={[22, 22, 1]}>
        <spriteMaterial map={glow} transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}

function Stars() {
  const geo = useMemo(() => {
    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 70 + Math.random() * 40;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      positions[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
      positions[i * 3 + 1] = Math.sin(phi) * r + 8;
      positions[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r - 30;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);
  return (
    <points geometry={geo}>
      <pointsMaterial size={0.22} color="#cfd8e8" transparent opacity={0.7} depthWrite={false} />
    </points>
  );
}

function FogBanks() {
  const tex = useMemo(() => glowTexture("#9fb4d8"), []);
  const banks = useMemo(
    () => [
      [0, 1.4, -6, 26, 7],
      [-4, 1.8, -16, 24, 6],
      [5, 1.2, -26, 22, 5],
      [-3, 2.2, -38, 20, 5],
      [4, 1.4, -52, 24, 6],
    ],
    [],
  );
  return (
    <>
      {banks.map(([x, y, z, w, h], i) => (
        <sprite key={i} position={[x, y, z]} scale={[w, h, 1]}>
          <spriteMaterial map={tex} transparent opacity={0.07} depthWrite={false} />
        </sprite>
      ))}
    </>
  );
}

function Lightning({ position = [0, 22, -18] as [number, number, number] }) {
  const light = useRef<THREE.PointLight>(null!);
  const next = useRef(5 + Math.random() * 7);
  const flash = useRef(0);
  useFrame((state, delta) => {
    if (flash.current > 0) {
      flash.current -= delta;
      light.current.intensity = 3.2;
    } else {
      light.current.intensity = 0;
      if (state.clock.elapsedTime > next.current) {
        flash.current = 0.11;
        next.current = state.clock.elapsedTime + 7 + Math.random() * 9;
      }
    }
  });
  return <pointLight ref={light} position={position} color="#c9dcff" intensity={0} distance={90} decay={1.2} />;
}

function Dust() {
  const geo = useDust(120, 10, 5);
  const ref = useRef<THREE.Points>(null!);
  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.03;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.035} color="#d8c9b0" transparent opacity={0.4} depthWrite={false} />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* Exterior                                                            */
/* ------------------------------------------------------------------ */

function Gate({ open = 0 }: { open?: number }) {
  const left = useRef<THREE.Group>(null!);
  const right = useRef<THREE.Group>(null!);
  useFrame((_, d) => {
    const target = THREE.MathUtils.clamp(open, 0, 1) * 1.25;
    left.current.rotation.y = THREE.MathUtils.damp(left.current.rotation.y, target, 3, d);
    right.current.rotation.y = THREE.MathUtils.damp(right.current.rotation.y, -target, 3, d);
  });
  const bars = Array.from({ length: 7 }, (_, i) => i * 0.36);
  return (
    <group position={[0, 0, 0.4]}>
      <group ref={left} position={[-2.6, 0, 0]}>
        <mesh position={[1.3, 1.5, 0]}>
          <boxGeometry args={[2.6, 0.08, 0.08]} />
          <meshStandardMaterial color="#211b22" metalness={0.6} roughness={0.5} />
        </mesh>
        <mesh position={[1.3, 3, 0]}>
          <boxGeometry args={[2.6, 0.08, 0.08]} />
          <meshStandardMaterial color="#211b22" metalness={0.6} roughness={0.5} />
        </mesh>
        {bars.map((x) => (
          <mesh key={x} position={[x, 2.2, 0]}>
            <boxGeometry args={[0.05, 3.1, 0.05]} />
            <meshStandardMaterial color="#19151d" metalness={0.7} roughness={0.4} />
          </mesh>
        ))}
        {bars.map((x) => (
          <mesh key={`s${x}`} position={[x, 3.85, 0]}>
            <coneGeometry args={[0.07, 0.28, 4]} />
            <meshStandardMaterial color="#19151d" metalness={0.7} roughness={0.4} />
          </mesh>
        ))}
      </group>
      <group ref={right} position={[2.6, 0, 0]}>
        <mesh position={[-1.3, 1.5, 0]}>
          <boxGeometry args={[2.6, 0.08, 0.08]} />
          <meshStandardMaterial color="#211b22" metalness={0.6} roughness={0.5} />
        </mesh>
        <mesh position={[-1.3, 3, 0]}>
          <boxGeometry args={[2.6, 0.08, 0.08]} />
          <meshStandardMaterial color="#211b22" metalness={0.6} roughness={0.5} />
        </mesh>
        {bars.map((x) => (
          <mesh key={x} position={[-x, 2.2, 0]}>
            <boxGeometry args={[0.05, 3.1, 0.05]} />
            <meshStandardMaterial color="#19151d" metalness={0.7} roughness={0.4} />
          </mesh>
        ))}
        {bars.map((x) => (
          <mesh key={`s${x}`} position={[-x, 3.85, 0]}>
            <coneGeometry args={[0.07, 0.28, 4]} />
            <meshStandardMaterial color="#19151d" metalness={0.7} roughness={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function DeadTree({ position, seed }: { position: [number, number, number]; seed: number }) {
  const branches = useMemo(() => {
    let s = seed;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    return Array.from({ length: 8 }, () => ({
      x: (rnd() - 0.5) * 0.5,
      y: 2.2 + rnd() * 2.6,
      z: (rnd() - 0.5) * 0.5,
      len: 0.9 + rnd() * 1.6,
      rot: rnd() * Math.PI * 2,
      tilt: 0.6 + rnd() * 0.8,
    }));
  }, [seed]);
  return (
    <group position={position}>
      <mesh position={[0, 2.6, 0]}>
        <cylinderGeometry args={[0.16, 0.36, 5.2, 6]} />
        <meshStandardMaterial color="#141118" roughness={1} />
      </mesh>
      {branches.map((b, i) => (
        <mesh key={i} position={[b.x, b.y, b.z]} rotation={[b.tilt, b.rot, b.tilt * 0.4]}>
          <cylinderGeometry args={[0.03, 0.09, b.len, 4]} />
          <meshStandardMaterial color="#141118" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function FacadeWindow({ position, lit = false }: { position: [number, number, number]; lit?: boolean }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null!);
  useFrame((state) => {
    if (!mat.current) return;
    const t = state.clock.elapsedTime;
    mat.current.emissiveIntensity = lit ? 0.55 + Math.sin(t * 2.3 + position[0] * 3) * 0.18 : 0.04;
  });
  return (
    <group position={position}>
      <mesh>
        <planeGeometry args={[0.85, 1.5]} />
        <meshStandardMaterial ref={mat} color="#0c0a10" emissive={lit ? "#e0a24a" : "#1a1a22"} emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[0.04, 1.6, 0.03]} />
        <meshStandardMaterial color="#221b21" />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[0.95, 0.04, 0.03]} />
        <meshStandardMaterial color="#221b21" />
      </mesh>
    </group>
  );
}

function Facade() {
  const windows: { p: [number, number, number]; lit: boolean }[] = [
    { p: [-9, 4.5, 0.65], lit: true },
    { p: [-6, 4.5, 0.65], lit: false },
    { p: [6, 4.5, 0.65], lit: false },
    { p: [9, 4.5, 0.65], lit: true },
    { p: [-9, 8.5, 0.65], lit: false },
    { p: [-6, 8.5, 0.65], lit: true },
    { p: [6, 8.5, 0.65], lit: true },
    { p: [9, 8.5, 0.65], lit: false },
    { p: [0, 10, 0.65], lit: true },
  ];
  return (
    <group position={[0, 0, -10]}>
      <mesh position={[-8, 7, 0]}>
        <boxGeometry args={[12, 14, 1.2]} />
        <meshStandardMaterial color="#17131c" roughness={0.95} />
      </mesh>
      <mesh position={[8, 7, 0]}>
        <boxGeometry args={[12, 14, 1.2]} />
        <meshStandardMaterial color="#17131c" roughness={0.95} />
      </mesh>
      <mesh position={[0, 13.2, 0]}>
        <boxGeometry args={[28, 3.6, 1.2]} />
        <meshStandardMaterial color="#17131c" roughness={0.95} />
      </mesh>
      <mesh position={[0, 17, -0.5]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[15, 5.5, 4]} />
        <meshStandardMaterial color="#100d13" roughness={1} />
      </mesh>
      <mesh position={[0, 15, -2.5]}>
        <boxGeometry args={[6, 18, 5]} />
        <meshStandardMaterial color="#15111a" roughness={0.95} />
      </mesh>
      <mesh position={[0, 25.5, -2.5]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[4.8, 6, 4]} />
        <meshStandardMaterial color="#0e0b12" roughness={1} />
      </mesh>
      {/* doorway */}
      <mesh position={[0, 3, 0.62]}>
        <boxGeometry args={[3.4, 6, 0.08]} />
        <meshBasicMaterial color="#050407" />
      </mesh>
      <mesh position={[0, 6.15, 0.7]}>
        <boxGeometry args={[3.8, 0.35, 0.18]} />
        <meshStandardMaterial color="#2a2028" />
      </mesh>
      {windows.map((w, i) => (
        <FacadeWindow key={i} position={w.p} lit={w.lit} />
      ))}
      {/* stone trim */}
      {[-14, -2, 2, 14].map((x) => (
        <mesh key={x} position={[x, 7, 0.65]}>
          <boxGeometry args={[0.5, 14, 0.12]} />
          <meshStandardMaterial color="#221b26" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Exterior() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#0a0b0f" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -4]}>
        <planeGeometry args={[3, 14]} />
        <meshStandardMaterial color="#1a171d" roughness={1} />
      </mesh>
      <Facade />
      <Gate open={0.55} />
      {[
        [-8, 0, -3],
        [-11, 0, -7],
        [9, 0, -4],
        [12, 0, -8],
        [-15, 0, -11],
        [15, 0, -12],
      ].map((p, i) => (
        <DeadTree key={i} position={p as [number, number, number]} seed={7 + i * 13} />
      ))}
      <mesh position={[0, 0.02, -10.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.4, 0.3]} />
        <meshBasicMaterial color="#2a1a1c" />
      </mesh>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Corridor, gallery, library, meeting hall, AI chamber                */
/* ------------------------------------------------------------------ */

function Portrait({
  position,
  rotation,
  featured = false,
  src,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  featured?: boolean;
  src?: string;
}) {
  const terror = useMansion((s) => featured && s.fired.includes("portrait"));
  const procedural = useMemo(() => portraitTexture(terror), [terror]);
  const [photo, setPhoto] = useState<THREE.Texture | null>(null);
  const group = useRef<THREE.Group>(null!);
  const pupils = useRef<THREE.Group>(null!);

  useEffect(() => {
    if (!src) { setPhoto(null); return; }
    const loader = new THREE.TextureLoader();
    let alive = true;
    loader.load(
      src,
      (t) => { if (alive) { t.colorSpace = THREE.SRGBColorSpace; setPhoto(t); } },
      undefined,
      () => { if (alive) setPhoto(null); },
    );
    return () => { alive = false; };
  }, [src]);

  useFrame((state) => {
    if (!group.current || !pupils.current) return;
    const local = group.current.worldToLocal(state.camera.position.clone());
    pupils.current.position.x = THREE.MathUtils.clamp(local.x * 0.022, -0.032, 0.032);
    pupils.current.position.y = THREE.MathUtils.clamp(local.y * 0.018, -0.024, 0.024);
  });

  const map = photo ?? procedural;
  const showPupils = !photo;

  return (
    <group ref={group} position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[1.5, 1.9, 0.12]} />
        <meshStandardMaterial color={featured ? "#6b4a2a" : "#3a2a1a"} metalness={0.45} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.071]}>
        <planeGeometry args={[1.14, 1.54]} />
        <meshStandardMaterial
          map={map}
          roughness={photo ? 0.82 : 0.92}
          emissive={terror ? "#2a080c" : "#0b0709"}
          emissiveIntensity={terror ? 0.55 : 0.35}
        />
      </mesh>
      {showPupils && (
        <>
          <mesh position={[-0.21, 0.1, 0.1]}>
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshBasicMaterial color="#efe6d6" />
          </mesh>
          <mesh position={[0.21, 0.1, 0.1]}>
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshBasicMaterial color="#efe6d6" />
          </mesh>
          <group ref={pupils} position={[0, 0.1, 0.135]}>
            <mesh position={[-0.21, 0, 0]}>
              <sphereGeometry args={[0.023, 8, 8]} />
              <meshBasicMaterial color={terror ? "#c43d4f" : "#140508"} />
            </mesh>
            <mesh position={[0.21, 0, 0]}>
              <sphereGeometry args={[0.023, 8, 8]} />
              <meshBasicMaterial color={terror ? "#c43d4f" : "#140508"} />
            </mesh>
          </group>
        </>
      )}
    </group>
  );
}

function BloodDecal({
  position,
  rotation = [-Math.PI / 2, 0, 0],
  scale = 1,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const map = useMemo(bloodTexture, []);
  return (
    <mesh position={position} rotation={rotation} scale={scale}>
      <planeGeometry args={[2.4, 2.4]} />
      <meshBasicMaterial map={map} transparent opacity={0.85} depthWrite={false} />
    </mesh>
  );
}

function Sconce({ position, rotation, red = false }: { position: [number, number, number]; rotation: [number, number, number]; red?: boolean }) {
  const light = useRef<THREE.PointLight>(null!);
  useFrame((state) => {
    if (light.current) light.current.intensity = 0.85 + Math.sin(state.clock.elapsedTime * 6.5 + position[2]) * 0.22;
  });
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, 0.12]}>
        <cylinderGeometry args={[0.05, 0.08, 0.4, 8]} />
        <meshStandardMaterial color="#2a2028" />
      </mesh>
      <mesh position={[0, 0.27, 0.12]}>
        <sphereGeometry args={[0.075, 8, 8]} />
        <meshBasicMaterial color={red ? "#c43d4f" : "#f0b45a"} />
      </mesh>
      <pointLight ref={light} position={[0, 0.3, 0.25]} color={red ? "#c43d4f" : "#e0a24a"} intensity={0.85} distance={5.5} decay={2} />
    </group>
  );
}

function FlickerLight({ position, red = false }: { position: [number, number, number]; red?: boolean }) {
  const light = useRef<THREE.PointLight>(null!);
  useFrame((state) => {
    const s = useMansion.getState();
    const scare = s.scare?.id === "flicker";
    const t = state.clock.elapsedTime;
    const base = scare ? (Math.sin(t * 32) > 0 ? 0.15 : 1.4) : 0.75 + Math.sin(t * 3.2) * 0.15;
    if (light.current) light.current.intensity = base;
  });
  return <pointLight ref={light} position={position} color={red ? "#c43d4f" : "#e0a24a"} intensity={0.8} distance={7} decay={2} />;
}

function Corridor() {
  const doorOpen = useMansion((s) => s.fired.includes("door"));
  const door = useRef<THREE.Group>(null!);
  useFrame((_, d) => {
    if (door.current) door.current.rotation.y = THREE.MathUtils.damp(door.current.rotation.y, doorOpen ? -1.35 : 0, 2, d);
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -20]}>
        <planeGeometry args={[7, 20]} />
        <meshStandardMaterial color="#121016" roughness={1} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.6, -20]}>
        <planeGeometry args={[7, 20]} />
        <meshStandardMaterial color="#0d0b10" roughness={1} />
      </mesh>
      {[-3.5, 3.5].map((x) => (
        <group key={x}>
          <mesh position={[x, 2.3, -20]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[20, 4.6]} />
            <meshStandardMaterial color="#17131c" roughness={0.98} />
          </mesh>
          {[-12, -16, -20, -24, -28].map((z) => (
            <mesh key={z} position={[x + (x < 0 ? 0.02 : -0.02), 2.3, z]} rotation={[0, Math.PI / 2, 0]}>
              <boxGeometry args={[0.16, 4.4, 0.05]} />
              <meshStandardMaterial color="#221b26" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
      <Portrait position={[-3.39, 2.35, -12]} rotation={[0, Math.PI / 2, 0]} src={GHOST_ASSETS["ghost-another-woman"]} />
      <Portrait position={[3.39, 2.35, -15]} rotation={[0, -Math.PI / 2, 0]} featured src={GHOST_ASSETS["victorian-elder"]} />
      <Portrait position={[-3.39, 2.35, -19]} rotation={[0, Math.PI / 2, 0]} />
      <Portrait position={[3.39, 2.35, -23]} rotation={[0, -Math.PI / 2, 0]} src={GHOST_ASSETS["ghost-woman"]} />
      <Portrait position={[-3.39, 2.35, -27]} rotation={[0, Math.PI / 2, 0]} />
      <Sconce position={[-3.38, 2.5, -10.5]} rotation={[0, Math.PI / 2, 0]} />
      <Sconce position={[3.38, 2.5, -21.5]} rotation={[0, -Math.PI / 2, 0]} red />
      <FlickerLight position={[0, 3.9, -18]} />
      <BloodDecal position={[0.4, 0.025, -14]} scale={1.1} />
      <BloodDecal position={[-0.8, 0.025, -22]} scale={0.8} />
      <BloodDecal position={[3.35, 1.5, -26]} rotation={[0, -Math.PI / 2, 0]} scale={0.7} />
      {/* the door that should have stayed closed */}
      <group position={[3.35, 0, -25]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 2.4, 0]}>
          <boxGeometry args={[1.8, 4.8, 0.16]} />
          <meshStandardMaterial color="#1a1418" roughness={0.9} />
        </mesh>
        <group ref={door} position={[-0.9, 0, 0.12]}>
          <mesh position={[0.9, 2.3, 0]}>
            <boxGeometry args={[1.8, 4.6, 0.12]} />
            <meshStandardMaterial color="#2a1c1e" roughness={0.85} />
          </mesh>
          <mesh position={[1.55, 2.2, 0.08]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#8a6a3a" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
        <mesh position={[0, 2.2, -0.2]}>
          <planeGeometry args={[1.6, 4.2]} />
          <meshBasicMaterial color="#030204" />
        </mesh>
      </group>
    </group>
  );
}

function Chandelier({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.2, 6]} />
        <meshStandardMaterial color="#2a2028" />
      </mesh>
      <mesh>
        <torusGeometry args={[1.1, 0.04, 6, 24]} />
        <meshStandardMaterial color="#3a2a1a" metalness={0.5} roughness={0.5} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1]}>
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.03, 0.04, 0.28, 6]} />
              <meshStandardMaterial color="#d8c9b0" />
            </mesh>
            <mesh position={[0, 0.32, 0]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshBasicMaterial color="#ffb45a" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Gallery() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -36]}>
        <planeGeometry args={[11, 12]} />
        <meshStandardMaterial color="#121016" roughness={1} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, -36]}>
        <planeGeometry args={[11, 12]} />
        <meshStandardMaterial color="#0d0b10" roughness={1} />
      </mesh>
      {[-5.5, 5.5].map((x) => (
        <mesh key={x} position={[x, 2.5, -36]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[12, 5]} />
          <meshStandardMaterial color="#19141d" roughness={0.98} />
        </mesh>
      ))}
      <mesh position={[0, 0.03, -36]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.2, 11]} />
        <meshStandardMaterial color="#3a0d18" roughness={1} />
      </mesh>
      {[
        { z: -32, l: GHOST_ASSETS["ghost-woman"], r: undefined },
        { z: -35, l: undefined, r: GHOST_ASSETS["victorian-elder"] },
        { z: -38, l: GHOST_ASSETS["ghost-another-woman"], r: undefined },
        { z: -41, l: undefined, r: GHOST_ASSETS["ghost-woman"] },
      ].map((p) => (
        <group key={p.z}>
          <Portrait position={[-5.38, 2.5, p.z]} rotation={[0, Math.PI / 2, 0]} src={p.l} />
          <Portrait position={[5.38, 2.5, p.z]} rotation={[0, -Math.PI / 2, 0]} src={p.r} />
        </group>
      ))}
      <Portrait position={[0, 2.6, -41.9]} rotation={[0, 0, 0]} featured src={GHOST_ASSETS["victorian-elder"]} />
      <Chandelier position={[0, 4.2, -36]} />
      <FlickerLight position={[0, 3.8, -38]} red />
      <BloodDecal position={[0.5, 0.035, -34]} scale={1.2} />
    </group>
  );
}

function Bookshelf({ position, rotation, seed }: { position: [number, number, number]; rotation: [number, number, number]; seed: number }) {
  const books = useMemo(() => {
    let s = seed;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    const colors = ["#3a1418", "#1e2a1a", "#2a1a12", "#1a1a2a", "#3a2a12", "#241016"];
    const out: { x: number; y: number; w: number; h: number; c: string }[] = [];
    [0.72, 1.62, 2.52].forEach((y) => {
      let x = -1.02;
      while (x < 0.95) {
        const w = 0.06 + rnd() * 0.09;
        const h = 0.34 + rnd() * 0.28;
        out.push({ x: x + w / 2, y: y + h / 2, w, h, c: colors[Math.floor(rnd() * colors.length)] });
        x += w + 0.012;
      }
    });
    return out;
  }, [seed]);
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[2.4, 3.2, 0.4]} />
        <meshStandardMaterial color="#191114" roughness={0.95} />
      </mesh>
      {[0.35, 1.25, 2.15, 3.05].map((y) => (
        <mesh key={y} position={[0, y, 0.22]}>
          <boxGeometry args={[2.4, 0.06, 0.36]} />
          <meshStandardMaterial color="#2a1c18" roughness={0.9} />
        </mesh>
      ))}
      {books.map((b, i) => (
        <mesh key={i} position={[b.x, b.y, 0.28]}>
          <boxGeometry args={[b.w, b.h, 0.22]} />
          <meshStandardMaterial color={b.c} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Library() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -48]}>
        <planeGeometry args={[10, 12]} />
        <meshStandardMaterial color="#121016" roughness={1} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, -48]}>
        <planeGeometry args={[10, 12]} />
        <meshStandardMaterial color="#0d0b10" roughness={1} />
      </mesh>
      {[-5, 5].map((x) => (
        <mesh key={x} position={[x, 2.5, -48]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[12, 5]} />
          <meshStandardMaterial color="#17131a" roughness={0.98} />
        </mesh>
      ))}
      {[-44.5, -47.5, -50.5].map((z, i) => (
        <group key={z}>
          <Bookshelf position={[-4.7, 0, z]} rotation={[0, Math.PI / 2, 0]} seed={11 + i * 7} />
          <Bookshelf position={[4.7, 0, z]} rotation={[0, -Math.PI / 2, 0]} seed={31 + i * 5} />
        </group>
      ))}
      {/* reading table */}
      <group position={[0, 0, -48]}>
        <mesh position={[0, 0.85, 0]}>
          <boxGeometry args={[2.4, 0.12, 1.4]} />
          <meshStandardMaterial color="#241a16" roughness={0.8} />
        </mesh>
        {[-0.9, 0.9].map((x) => (
          <mesh key={x} position={[x, 0.42, 0]}>
            <boxGeometry args={[0.12, 0.84, 0.12]} />
            <meshStandardMaterial color="#1a1210" />
          </mesh>
        ))}
        <mesh position={[0, 0.95, 0]} rotation={[-0.08, 0, 0]}>
          <boxGeometry args={[0.8, 0.04, 0.56]} />
          <meshStandardMaterial color="#2a1c1a" />
        </mesh>
        <mesh position={[-0.36, 0.99, 0]} rotation={[-0.08, 0.2, 0]}>
          <planeGeometry args={[0.62, 0.44]} />
          <meshStandardMaterial color="#d8c9b0" emissive="#8a6a3a" emissiveIntensity={0.25} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.36, 0.99, 0]} rotation={[-0.08, -0.2, 0]}>
          <planeGeometry args={[0.62, 0.44]} />
          <meshStandardMaterial color="#d8c9b0" emissive="#8a6a3a" emissiveIntensity={0.25} side={THREE.DoubleSide} />
        </mesh>
        <pointLight position={[0, 1.4, 0]} color="#e0a24a" intensity={0.6} distance={4} decay={2} />
      </group>
      <Chandelier position={[0, 4.3, -46]} />
      <FlickerLight position={[0, 3.7, -50]} />
      <BloodDecal position={[1.4, 0.03, -46]} scale={0.9} />
    </group>
  );
}

function Candle({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const flame = useRef<THREE.Mesh>(null!);
  useFrame((state) => {
    if (!flame.current) return;
    const s = 0.85 + Math.sin(state.clock.elapsedTime * 9 + position[0] * 4) * 0.16;
    flame.current.scale.set(s, 1 / s, s);
  });
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.035, 0.045, 0.36, 6]} />
        <meshStandardMaterial color="#d8c9b0" />
      </mesh>
      <mesh ref={flame} position={[0, 0.42, 0]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshBasicMaterial color="#ffb45a" />
      </mesh>
    </group>
  );
}

function MeetingTable({ centered = false }: { centered?: boolean }) {
  const x = centered ? 0 : 1.8;
  return (
    <group position={[x, 0, -60]}>
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[3.2, 0.18, 8]} />
        <meshStandardMaterial color="#241a16" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.86, 0]}>
        <boxGeometry args={[3.4, 0.08, 8.2]} />
        <meshStandardMaterial color="#1a1210" roughness={0.9} />
      </mesh>
      {[-3.6, 0, 3.6].map((z) => (
        <mesh key={z} position={[0, 0.45, z]}>
          <boxGeometry args={[0.18, 0.9, 0.18]} />
          <meshStandardMaterial color="#1a1210" />
        </mesh>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} position={[i % 2 === 0 ? -1.9 : 1.9, 0, -3.2 + Math.floor(i / 2) * 3.1]}>
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[0.7, 0.08, 0.7]} />
            <meshStandardMaterial color="#1c1412" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.05, i % 2 === 0 ? -0.3 : 0.3]}>
            <boxGeometry args={[0.7, 1.2, 0.08]} />
            <meshStandardMaterial color="#241a16" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {[-2.5, -0.8, 0.9, 2.6].map((z, i) => (
        <Candle key={z} position={[i % 2 === 0 ? -0.9 : 0.9, 1.04, z]} scale={1.1} />
      ))}
      <Chandelier position={[0, 5.2, 0]} />
      <pointLight position={[0, 4.2, 0]} color="#e0a24a" intensity={0.8} distance={9} decay={2} />
    </group>
  );
}

function MeetingHall({ centered = false }: { centered?: boolean }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -60]}>
        <planeGeometry args={[13, 13]} />
        <meshStandardMaterial color="#100e13" roughness={1} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 6, -60]}>
        <planeGeometry args={[13, 13]} />
        <meshStandardMaterial color="#0b0910" roughness={1} />
      </mesh>
      {[-6, 6].map((x) => (
        <mesh key={x} position={[x, 3, -60]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[13, 6]} />
          <meshStandardMaterial color="#17131c" roughness={0.98} />
        </mesh>
      ))}
      <mesh position={[0, 3, -66.5]} rotation={[0, 0, 0]}>
        <planeGeometry args={[13, 6]} />
        <meshStandardMaterial color="#141019" roughness={0.98} />
      </mesh>
      {/* gothic windows */}
      {[-4.5, -1.5, 1.5, 4.5].map((x) => (
        <group key={x} position={[x, 3.4, -66.4]}>
          <mesh>
            <planeGeometry args={[1.1, 2.6]} />
            <meshStandardMaterial color="#0c1220" emissive="#4a6a9a" emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[0, 1.35, 0]} rotation={[0, 0, Math.PI / 4]}>
            <planeGeometry args={[0.78, 0.78]} />
            <meshStandardMaterial color="#0c1220" emissive="#4a6a9a" emissiveIntensity={0.35} />
          </mesh>
        </group>
      ))}
      <MeetingTable centered={centered} />
      <BloodDecal position={[0.4, 0.03, -57]} scale={1.1} />
      <pointLight position={[0, 2, -62]} color="#c43d4f" intensity={0.5} distance={8} decay={2} />
    </group>
  );
}

function AIChamber() {
  const brain = useRef<THREE.Group>(null!);
  const rings = useRef<THREE.Group>(null!);
  useFrame((state) => {
    if (brain.current) {
      brain.current.rotation.y += 0.004;
      brain.current.position.y = 3 + Math.sin(state.clock.elapsedTime * 0.8) * 0.08;
    }
    if (rings.current) {
      rings.current.rotation.z += 0.002;
      rings.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.25;
    }
  });
  return (
    <group position={[0, 0, -73]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[8, 32]} />
        <meshStandardMaterial color="#0c0a10" roughness={1} />
      </mesh>
      <mesh position={[0, 3.5, 0]}>
        <cylinderGeometry args={[8, 8, 7, 24, 1, true]} />
        <meshStandardMaterial color="#14101a" side={THREE.BackSide} roughness={1} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[1.1, 1.6, 1, 16]} />
        <meshStandardMaterial color="#1a141e" roughness={0.9} />
      </mesh>
      <group ref={brain} position={[0, 3, 0]}>
        <mesh>
          <icosahedronGeometry args={[1.25, 2]} />
          <meshStandardMaterial color="#2a0810" emissive="#c43d4f" emissiveIntensity={0.9} wireframe />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.95, 2]} />
          <meshBasicMaterial color="#c43d4f" transparent opacity={0.22} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.36, 16, 16]} />
          <meshBasicMaterial color="#f2e6d8" />
        </mesh>
        <group ref={rings}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.8, 0.02, 8, 64]} />
            <meshBasicMaterial color="#c43d4f" transparent opacity={0.7} />
          </mesh>
          <mesh rotation={[0, 0.6, 0.4]}>
            <torusGeometry args={[2.2, 0.015, 8, 64]} />
            <meshBasicMaterial color="#a78bfa" transparent opacity={0.45} />
          </mesh>
        </group>
        <pointLight color="#c43d4f" intensity={2.2} distance={12} decay={2} />
      </group>
      <mesh position={[0, 7.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.6, 0.03, 8, 64]} />
        <meshBasicMaterial color="#c43d4f" transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Character                                                           */
/* ------------------------------------------------------------------ */

function Explorer() {
  const group = useRef<THREE.Group>(null!);
  const legL = useRef<THREE.Group>(null!);
  const legR = useRef<THREE.Group>(null!);
  const armL = useRef<THREE.Group>(null!);
  const armR = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);
  const phase = useRef(0);

  useFrame((state, delta) => {
    const s = useMansion.getState();
    const target = -2 - s.progress * 68;
    const z = THREE.MathUtils.damp(group.current.position.z, target, 3.4, delta);
    group.current.position.z = z;
    const frozen = !!s.scare;
    const speed = Math.abs(target - z);
    phase.current += delta * (frozen ? 0 : 2.2 + Math.min(6, speed * 2.4));
    const swing = frozen ? 0 : Math.sin(phase.current) * 0.52;
    if (legL.current) legL.current.rotation.x = swing;
    if (legR.current) legR.current.rotation.x = -swing;
    if (armL.current) armL.current.rotation.x = -swing * 0.6;
    if (armR.current) armR.current.rotation.x = swing * 0.6;
    if (head.current) head.current.rotation.y = frozen ? 0.35 : Math.sin(state.clock.elapsedTime * 0.5) * 0.12;
    group.current.position.y = frozen ? 0 : Math.abs(Math.sin(phase.current)) * 0.035;

    const cam = state.camera;
    const t = state.clock.elapsedTime;
    const sway = s.reducedMotion ? 0 : Math.sin(t * 0.45) * 0.12;
    const shake = s.scare && !s.reducedMotion ? 0.05 : 0;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, sway + (Math.random() - 0.5) * shake, 2, delta);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, 2.6 + (Math.random() - 0.5) * shake, 2, delta);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, z + 6.6, 4, delta);
    cam.lookAt(0, 1.55, z - 4.2);
  });

  return (
    <group ref={group} name="explorer" position={[0, 0, -2]}>
      <group ref={legL} position={[-0.16, 0.92, 0]}>
        <mesh position={[0, -0.42, 0]}>
          <capsuleGeometry args={[0.085, 0.55, 4, 8]} />
          <meshStandardMaterial color="#1b1720" roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.83, 0.06]}>
          <boxGeometry args={[0.15, 0.09, 0.28]} />
          <meshStandardMaterial color="#0b0910" />
        </mesh>
      </group>
      <group ref={legR} position={[0.16, 0.92, 0]}>
        <mesh position={[0, -0.42, 0]}>
          <capsuleGeometry args={[0.085, 0.55, 4, 8]} />
          <meshStandardMaterial color="#1b1720" roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.83, 0.06]}>
          <boxGeometry args={[0.15, 0.09, 0.28]} />
          <meshStandardMaterial color="#0b0910" />
        </mesh>
      </group>
      <mesh position={[0, 1.28, 0]}>
        <cylinderGeometry args={[0.44, 0.3, 1, 10, 1, true]} />
        <meshStandardMaterial color="#17131c" side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.55, 0]}>
        <cylinderGeometry args={[0.26, 0.33, 0.72, 8]} />
        <meshStandardMaterial color="#211a25" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.84, 0]}>
        <torusGeometry args={[0.2, 0.055, 8, 16]} />
        <meshStandardMaterial color="#7a1626" roughness={0.8} />
      </mesh>
      <group ref={armL} position={[-0.34, 1.68, 0]}>
        <mesh position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.06, 0.45, 4, 8]} />
          <meshStandardMaterial color="#1b1720" roughness={0.9} />
        </mesh>
      </group>
      <group ref={armR} position={[0.34, 1.68, 0]}>
        <mesh position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.06, 0.45, 4, 8]} />
          <meshStandardMaterial color="#1b1720" roughness={0.9} />
        </mesh>
      </group>
      <group ref={head} position={[0, 2.06, 0]}>
        <mesh>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial color="#b7a99b" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.06, -0.1]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color="#151015" roughness={1} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.03, 16]} />
          <meshStandardMaterial color="#0d0b10" />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.19, 0.22, 0.28, 12]} />
          <meshStandardMaterial color="#0d0b10" />
        </mesh>
      </group>
      <group position={[0.42, 1.2, 0.12]}>
        <mesh>
          <boxGeometry args={[0.16, 0.22, 0.16]} />
          <meshStandardMaterial color="#2a1a10" />
        </mesh>
        <mesh>
          <boxGeometry args={[0.11, 0.16, 0.11]} />
          <meshBasicMaterial color="#ffb45a" />
        </mesh>
        <pointLight color="#ff9a4a" intensity={0.9} distance={5} decay={2} />
      </group>
    </group>
  );
}

function ShadowBehind() {
  const scare = useMansion((s) => s.scare);
  const active = scare?.id === "shadow";
  const group = useRef<THREE.Group>(null!);
  const start = useRef(0);
  const [tex, setTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!active) return;
    start.current = 0;
    const loader = new THREE.TextureLoader();
    let alive = true;
    loader.load(
      GHOST_ASSETS["ghost-another-woman"],
      (t) => { if (alive) { t.colorSpace = THREE.SRGBColorSpace; setTex(t); } },
      undefined,
      () => { if (alive) setTex(null); },
    );
    return () => { alive = false; };
  }, [active, scare?.nonce]);

  useFrame((state, delta) => {
    if (!group.current || !active) return;
    if (start.current === 0) start.current = state.clock.elapsedTime;
    const t = (state.clock.elapsedTime - start.current) / 2.2;
    const p = THREE.MathUtils.clamp(t, 0, 1);
    const z = useMansion.getState().progress * -68 - 2;
    // Pass in front of the player, slightly ahead, crossing left->right.
    group.current.position.z = z - 2.8 - p * 1.2;
    group.current.position.x = THREE.MathUtils.lerp(-3.2, 3.2, p);
    group.current.position.y = 0;
    group.current.rotation.y = Math.PI;
    const fade = p < 0.12 ? p / 0.12 : p > 0.82 ? (1 - p) / 0.18 : 1;
    group.current.visible = fade > 0.01;
    group.current.traverse((obj) => {
      const mat = (obj as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (!mat) return;
      const mats = Array.isArray(mat) ? mat : [mat];
      mats.forEach((m) => { if ("opacity" in m) { m.transparent = true; (m as THREE.MeshBasicMaterial).opacity = 0.82 * fade; } });
    });
  });

  if (!active) return null;
  return (
    <group ref={group}>
      {tex ? (
        <mesh position={[0, 2.15, 0]}>
          <planeGeometry args={[2.6, 4.2]} />
          <meshBasicMaterial map={tex} transparent opacity={0.85} color="#1a0d10" depthWrite={false} />
        </mesh>
      ) : (
        <>
          <mesh position={[0, 1.1, 0]}>
            <capsuleGeometry args={[0.28, 1.1, 4, 8]} />
            <meshBasicMaterial color="#020103" transparent opacity={0.85} />
          </mesh>
          <mesh position={[0, 2.1, 0]}>
            <sphereGeometry args={[0.24, 12, 12]} />
            <meshBasicMaterial color="#020103" transparent opacity={0.85} />
          </mesh>
          <mesh position={[-0.34, 1.2, 0]} rotation={[0, 0, 0.4]}>
            <capsuleGeometry args={[0.07, 0.8, 4, 8]} />
            <meshBasicMaterial color="#020103" transparent opacity={0.85} />
          </mesh>
          <mesh position={[0.34, 1.2, 0]} rotation={[0, 0, -0.4]}>
            <capsuleGeometry args={[0.07, 0.8, 4, 8]} />
            <meshBasicMaterial color="#020103" transparent opacity={0.85} />
          </mesh>
        </>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Scenes                                                              */
/* ------------------------------------------------------------------ */

function EntryCamera({ entering }: { entering: boolean }) {
  const start = useRef<number | null>(null);
  useFrame((state, delta) => {
    if (entering && start.current === null) start.current = state.clock.elapsedTime;
    const k = start.current === null ? 0 : Math.min(1, (state.clock.elapsedTime - start.current) / 1.7);
    const targetZ = 9 - k * 6.5;
    const cam = state.camera;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, 0, 2, delta);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, 2.5 + Math.sin(state.clock.elapsedTime * 0.4) * 0.04, 2, delta);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, targetZ, 2.4, delta);
    cam.lookAt(0, 4.4, -14);
  });
  return null;
}

function EntryScene({ entering }: { entering: boolean }) {
  return (
    <>
      <Sky />
      <Stars />
      <Moon />
      <ambientLight intensity={0.22} color="#8fa3c8" />
      <directionalLight position={[8, 14, 6]} intensity={0.4} color="#b7c8e6" />
      <Lightning />
      <Exterior />
      <Gate open={entering ? 1 : 0.15} />
      <FogBanks />
      <EntryCamera entering={entering} />
    </>
  );
}

function JourneyScene() {
  return (
    <>
      <Sky />
      <Stars />
      <Moon />
      <ambientLight intensity={0.16} color="#8fa3c8" />
      <directionalLight position={[6, 14, 2]} intensity={0.28} color="#b7c8e6" />
      <Lightning position={[0, 18, -20]} />
      <Exterior />
      <Corridor />
      <Gallery />
      <Library />
      <MeetingHall />
      <AIChamber />
      <Explorer />
      <ShadowBehind />
      <Dust />
      <FogBanks />
    </>
  );
}

function OrbitCamera() {
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime * 0.07;
    const cam = state.camera;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, Math.sin(t) * 2.4, 1.4, delta);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, 3.1, 1.4, delta);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, 7.5 + Math.cos(t) * 1.2, 1.4, delta);
    cam.lookAt(0, 1.3, -1.5);
  });
  return null;
}

function MeetingScene() {
  return (
    <>
      <Sky />
      <ambientLight intensity={0.18} color="#8fa3c8" />
      <directionalLight position={[5, 10, 4]} intensity={0.25} color="#b7c8e6" />
      <MeetingHall centered />
      <Dust />
      <FogBanks />
      <OrbitCamera />
    </>
  );
}

export function MansionCanvas({ variant = "journey", entering = false }: { variant?: Variant; entering?: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.15]}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance", stencil: false, depth: true }}
      camera={{ position: variant === "meeting" ? [0, 3.1, 8] : [0, 2.6, 9], fov: 55, near: 0.1, far: 120 }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.1;
        gl.setClearColor("#05060a");
        scene.fog = new THREE.Fog("#05060a", 7, 32);
      }}
    >
      {variant === "entry" && <EntryScene entering={entering} />}
      {variant === "journey" && <JourneyScene />}
      {variant === "meeting" && <MeetingScene />}
    </Canvas>
  );
}
