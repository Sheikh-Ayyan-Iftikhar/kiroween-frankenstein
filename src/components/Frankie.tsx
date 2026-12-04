"use client";
import { useEffect, useRef, useState } from "react";

export type FrankieMood = "idle" | "happy" | "suspicious" | "thinking" | "celebrate" | "asleep" | "peek";

export function Frankie({ mood = "idle", size = 72, className = "" }: { mood?: FrankieMood; size?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [eyes, setEyes] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);
  const [easter, setEaster] = useState(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      const d = Math.hypot(dx, dy) || 1;
      const max = 4;
      setEyes({ x: (dx / d) * Math.min(max, d / 40), y: (dy / d) * Math.min(max, d / 40) });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 140);
    }, 3200 + Math.random() * 2000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!easter) return;
    const t = setTimeout(() => setEaster(false), 2400);
    return () => clearTimeout(t);
  }, [easter]);

  const eyeScale = blink ? 0.15 : 1;
  const suspicious = mood === "suspicious";
  const happy = mood === "happy" || mood === "celebrate";

  return (
    <div ref={ref} className={`frankie ${className}`} style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 100 100" width={size} height={size}>
        {/* head */}
        <rect x="22" y="18" width="56" height="62" rx="14" fill="#19171d" stroke="#8f1d2c" strokeWidth="2" />
        {/* bolts */}
        <circle cx="18" cy="40" r="5" fill="#2e2a34" stroke="#c43d4f" strokeWidth="1.5" onClick={() => setEaster(true)} className="cursor-pointer" />
        <circle cx="82" cy="40" r="5" fill="#2e2a34" stroke="#c43d4f" strokeWidth="1.5" onClick={() => setEaster(true)} className="cursor-pointer" />
        {/* scar */}
        <path d="M30 28 L70 28" stroke="#c43d4f" strokeWidth="1.5" strokeDasharray="4 3" />
        {/* eyes */}
        <g transform={`translate(${eyes.x},${eyes.y})`}>
          <ellipse cx="38" cy="46" rx="7" ry={7 * eyeScale} fill="#e8e2d8" />
          <ellipse cx="62" cy="46" rx="7" ry={7 * eyeScale} fill="#e8e2d8" />
          {!blink && (
            <>
              <circle cx={38 + (suspicious ? -1 : 0)} cy="46" r="3" fill="#8f1d2c" />
              <circle cx={62 + (suspicious ? 1 : 0)} cy="46" r="3" fill="#8f1d2c" />
            </>
          )}
        </g>
        {/* mouth */}
        {happy ? (
          <path d="M40 66 Q50 74 60 66" stroke="#a5c96b" strokeWidth="2" fill="none" />
        ) : suspicious ? (
          <line x1="42" y1="68" x2="58" y2="68" stroke="#c43d4f" strokeWidth="2" />
        ) : (
          <path d="M42 68 Q50 64 58 68" stroke="#96919a" strokeWidth="2" fill="none" />
        )}
        {/* goggles on thinking */}
        {mood === "thinking" && (
          <rect x="28" y="38" width="44" height="16" rx="4" fill="none" stroke="#a78bfa" strokeWidth="1.5" opacity="0.8" />
        )}
      </svg>
      {mood === "celebrate" && (
        <div className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 text-toxic text-xs">✨</div>
      )}
      {easter && (
        <div className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] text-blood">EXPERIMENT 404: HUMAN CURIOSITY DETECTED.</div>
      )}
    </div>
  );
}
