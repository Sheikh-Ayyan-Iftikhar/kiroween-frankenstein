"use client";
import { useEffect, useState } from "react";
import { Frankie } from "./Frankie";
import { Pumpkin } from "./BloodVeil";

export function Awakening() {
  const [phase, setPhase] = useState(0);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem("frankenstein-awakened")) return;
    setShow(true);
    const steps = [300, 1100, 2000, 2900, 3800, 4700];
    const timers = steps.map((t, i) => setTimeout(() => setPhase(i + 1), t));
    const end = setTimeout(() => finish(), 5900);
    return () => { timers.forEach(clearTimeout); clearTimeout(end); };
  }, []);

  const finish = () => { localStorage.setItem("frankenstein-awakened", "1"); setShow(false); };

  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-void text-ink overflow-hidden" onClick={finish}>
      {/* flicker light */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(60rem 30rem at 50% 40%, rgba(196,61,79,0.12), transparent 70%)", animation: "flicker 2s infinite" }} />
      <div className="font-mono text-xs tracking-[0.3em] text-muted space-y-2 text-center">
        {phase >= 1 && <p className="fade">CONTAINMENT SYSTEM: OFFLINE</p>}
        {phase >= 2 && <p className="fade">RESTARTING EXPERIMENT...</p>}
        {phase >= 3 && <p className="fade">MEMORY FRAGMENTS DETECTED...</p>}
        {phase >= 4 && <p className="fade">SUBJECT IDENTIFICATION: UNKNOWN</p>}
      </div>
      {phase >= 5 && (
        <div className="mt-8" style={{ opacity: 1, transition: "opacity 0.8s" }}>
          <Frankie mood="asleep" size={140} />
        </div>
      )}
      {phase >= 6 && (
        <p className="mt-6 font-display text-2xl text-blood flicker">YOU SHOULDN&apos;T BE HERE.</p>
      )}
      {phase >= 6 && (
        <p className="mt-2 text-sm text-muted fade">BUT SINCE YOU ARE...</p>
      )}
      <button onClick={finish} className="absolute bottom-8 right-8 text-xs text-muted underline">Skip</button>
      <div className="absolute bottom-8 left-8 opacity-80">
        <Pumpkin size={36} />
      </div>
    </div>
  );
}
