"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CHAPTERS, SCARES, useMansion } from "@/lib/mansion-store";
import { initAudio, setAudioMuted, startAmbient, stopAmbient } from "@/lib/mansion-audio";
import dynamic from "next/dynamic";
import { CanvasGuard } from "./CanvasGuard";
import { ScareOverlay } from "./ScareOverlay";
import { ENVIRONMENTS } from "@/lib/horror-assets";

const MansionCanvas = dynamic(() => import("./MansionCanvas").then((m) => m.MansionCanvas), { ssr: false });

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

function ProgressBar() {
  const progress = useMansion((s) => s.progress);
  return (
    <div
      className="pointer-events-none fixed bottom-0 left-0 z-30 h-px bg-gradient-to-r from-blood/70 via-blood/30 to-transparent transition-[width] duration-150"
      style={{ width: `${Math.round(progress * 1000) / 10}%` }}
      aria-hidden="true"
    />
  );
}

export function MansionJourney() {
  const ref = useRef<HTMLDivElement>(null);
  const lastProgress = useRef<number | null>(null);
  const [active, setActive] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [ready, setReady] = useState(false);

  const setProgress = useMansion((s) => s.setProgress);
  const setChapterStore = useMansion((s) => s.setChapter);
  const scaresEnabled = useMansion((s) => s.scaresEnabled);
  const soundEnabled = useMansion((s) => s.soundEnabled);
  const reducedMotion = useMansion((s) => s.reducedMotion);
  const setScaresEnabled = useMansion((s) => s.setScaresEnabled);
  const setSoundEnabled = useMansion((s) => s.setSoundEnabled);
  const setReducedMotion = useMansion((s) => s.setReducedMotion);
  const triggerScare = useMansion((s) => s.triggerScare);

  // Rehydrate the persisted dread settings once on the client.
  useEffect(() => {
    void useMansion.persist.rehydrate();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) setReducedMotion(true);
    setReady(true);
  }, [setReducedMotion]);

  useEffect(() => {
    document.documentElement.dataset.motion = reducedMotion ? "off" : "on";
  }, [reducedMotion]);

  // Mount the WebGL journey only while it is near the viewport.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting);
        setActive(hit);
        if (hit && !document.documentElement.dataset.motionSeen) {
          document.documentElement.dataset.motionSeen = "1";
        }
      },
      { rootMargin: "240px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const read = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const total = el.offsetHeight - window.innerHeight;
    const p = total > 0 ? clamp(-rect.top / total) : 0;
    const c = Math.min(CHAPTERS.length - 1, Math.floor(p * CHAPTERS.length));
    const prevStore = useMansion.getState().progress;
    if (Math.abs(prevStore - p) > 0.002) setProgress(p);
    setChapter((prev) => (prev === c ? prev : c));
    const prevChapter = useMansion.getState().chapter;
    if (prevChapter !== c) setChapterStore(c);

    const inView = rect.top < window.innerHeight * 0.9 && rect.bottom > window.innerHeight * 0.1;
    if (!ready || !inView || !scaresEnabled || reducedMotion) {
      lastProgress.current = p;
      return;
    }
    const previous = lastProgress.current ?? p;
    for (const scare of SCARES) {
      if (previous < scare.at && p >= scare.at) triggerScare(scare.id);
    }
    lastProgress.current = p;
  }, [ready, reducedMotion, scaresEnabled, setChapterStore, setProgress, triggerScare]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        read();
      });
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [read]);

  const jump = (index: number) => {
    document.getElementById(`chapter-${CHAPTERS[index].id}`)?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setAudioMuted(!next);
    if (next) {
      initAudio();
      startAmbient();
    } else {
      stopAmbient();
    }
  };

  const toggleMotion = () => {
    setReducedMotion(!reducedMotion);
  };

  return (
    <section id="mansion-journey" ref={ref} className="mansion-journey" aria-label="Explore the mansion">
      {active && (
        <div className="journey-canvas" aria-hidden="true">
          <CanvasGuard label="journey" background={ENVIRONMENTS["mansion-exterior"]}>
            <MansionCanvas variant="journey" />
          </CanvasGuard>
        </div>
      )}

      <div className="journey-content">
        {CHAPTERS.map((c, i) => (
          <div
            key={c.id}
            id={`chapter-${c.id}`}
            className={`journey-chapter ${i % 2 === 1 ? "right" : ""}`}
            data-chapter={c.id}
          >
            <span className="journey-index" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <div className="journey-panel">
              <p className="journey-eyebrow">{c.eyebrow} · {c.label}</p>
              <h2 className="journey-title">{c.title}</h2>
              <p className="journey-copy">{c.copy}</p>
              {i === CHAPTERS.length - 1 ? (
                <div className="mt-6 flex flex-wrap gap-4">
                  <Link className="journey-link" href="/login?next=/meeting/demo-launch">Enter the meeting chamber →</Link>
                  <Link className="journey-link" href="/login">Leave the mansion</Link>
                </div>
              ) : (
                <button type="button" className="journey-link" onClick={() => jump(i + 1)}>
                  Continue deeper →
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <nav className="journey-rail" aria-label="Mansion chapters">
        {CHAPTERS.map((c, i) => (
          <a
            key={c.id}
            href={`#chapter-${c.id}`}
            aria-current={chapter === i}
            aria-label={`${c.eyebrow}: ${c.label}`}
            onClick={(e) => {
              e.preventDefault();
              jump(i);
            }}
          >
            <i aria-hidden="true" />
          </a>
        ))}
      </nav>

      <div className="dread-dock" role="group" aria-label="Dread settings">
        <span className="dread-label">Dread</span>
        <button type="button" className="dread-btn" aria-pressed={soundEnabled} onClick={toggleSound}>
          {soundEnabled ? "Sound on" : "Sound off"}
        </button>
        <button type="button" className="dread-btn" aria-pressed={scaresEnabled} onClick={() => setScaresEnabled(!scaresEnabled)}>
          {scaresEnabled ? "Scares on" : "Scares off"}
        </button>
        <button type="button" className="dread-btn" aria-pressed={!reducedMotion} onClick={toggleMotion}>
          {reducedMotion ? "Motion off" : "Motion on"}
        </button>
      </div>

      <ProgressBar />

      <ScareOverlay />
    </section>
  );
}
