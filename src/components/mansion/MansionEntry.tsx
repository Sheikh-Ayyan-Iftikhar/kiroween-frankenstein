"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { CanvasGuard } from "./CanvasGuard";

const MansionCanvas = dynamic(() => import("./MansionCanvas").then((m) => m.MansionCanvas), { ssr: false });
import { useMansion } from "@/lib/mansion-store";
import { initAudio, playGate, setAudioMuted, startAmbient } from "@/lib/mansion-audio";
import { ENVIRONMENTS } from "@/lib/horror-assets";

export function MansionEntry() {
  const [entering, setEntering] = useState(false);
  const [gone, setGone] = useState(false);
  const reduced = useMansion((s) => s.reducedMotion);
  const setSoundEnabled = useMansion((s) => s.setSoundEnabled);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) useMansion.getState().setReducedMotion(true);
    return () => timers.current.forEach((t) => window.clearTimeout(t));
  }, []);

  const enter = () => {
    if (entering) return;
    setEntering(true);
    useMansion.getState().resetJourney();
    initAudio();
    const soundOn = useMansion.getState().soundEnabled;
    setAudioMuted(!soundOn);
    if (soundOn) {
      startAmbient();
      playGate();
    }
    const behaviour: ScrollBehavior = reduced ? "auto" : "smooth";
    timers.current.push(
      window.setTimeout(() => {
        document.getElementById("mansion-journey")?.scrollIntoView({ behavior: behaviour, block: "start" });
      }, 1650),
    );
    timers.current.push(window.setTimeout(() => setGone(true), 3200));
  };

  return (
    <section className="mansion-entry" aria-label="The Frankenstein mansion">
      {!gone && (
        <div className="mansion-canvas" aria-hidden="true">
          <CanvasGuard label="entry" background={ENVIRONMENTS["mansion-exterior"]}>
            <MansionCanvas variant="entry" entering={entering} />
          </CanvasGuard>
        </div>
      )}
      {gone && (
        <div
          className="mansion-canvas"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse 60% 40% at 50% 30%, rgba(74, 10, 20, 0.5), transparent 70%), linear-gradient(180deg, #0a0b12, #05060a 70%)",
          }}
        />
      )}
      <div className="entry-vignette" aria-hidden="true" />

      <header className="entry-nav">
        <Link href="/" className="entry-brand">Frankenstein</Link>
        <nav aria-label="Main" className="entry-navlinks">
          <Link href="/features">Features</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/login?next=/meeting/demo-launch">Meeting room</Link>
        </nav>
        <Link href="/login">Log in</Link>
        <Link className="entry-enter" href="/signup" style={{ minHeight: 42, padding: "0 1rem", fontSize: "0.7rem", letterSpacing: "0.16em" }}>
          Try the demo
        </Link>
      </header>

      <div className={`entry-copy ${entering ? "is-entering" : ""}`}>
        <p className="entry-eyebrow">Kiroween 2026 · AI meeting intelligence</p>
        <h1 className="entry-title">Frankenstein</h1>
        <p className="entry-sub">Turn meetings into transcripts, decisions, and action items — inside a haunted mansion.</p>
        <div className="entry-actions">
          <button type="button" className="entry-enter" onClick={enter} disabled={entering}>
            {entering ? "The gate is open…" : "Enter the Mansion"}
          </button>
          <Link className="entry-skip" href="/login?next=/meeting/demo-launch">
            Skip to the meeting room →
          </Link>
        </div>
        <p className="entry-fine">
          A frontend prototype. Headphones recommended. Contains sudden sounds, flickering light and jump scares. You can
          disable both at any time.
        </p>
      </div>

      <div className="entry-scroll" aria-hidden="true">
        <span />
        The path is open
      </div>
    </section>
  );
}
