"use client";
import { useEffect, useState } from "react";
import { useMansion, type ScareId } from "@/lib/mansion-store";
import { playSting } from "@/lib/mansion-audio";
import { CHARACTERS, GHOST_ASSETS, PRANK_ASSETS, type GhostAssetId, type HorrorCharacterId, type HorrorPrankAssetId } from "@/lib/horror-assets";

type FaceKind = "slasher" | "clown" | "wraith" | "doll";

const SCARE_TO_PRANK: Record<ScareId, HorrorPrankAssetId> = {
  "sudden-face": "sudden-face",
  portrait: "haunted-portrait",
  shadow: "shadow-behind",
  flicker: "flickering-entity",
  door: "unexpected-door",
  final: "final-monster",
};

const SCARE_TO_CHARACTER: Record<ScareId, HorrorCharacterId> = {
  "sudden-face": "pale-woman",
  portrait: "victorian-elder",
  shadow: "shadow-entity",
  flicker: "possessed-clown",
  door: "faceless-woman",
  final: "frankenstein-monster",
};

// Prefer real ghost images the user added; fall back to guide prank/character assets, then SVG.
const SCARE_GHOSTS: Record<ScareId, GhostAssetId[]> = {
  "sudden-face": ["ghost-woman", "horror-doll"],
  portrait: ["victorian-elder", "horror-doll"],
  shadow: ["ghost-another-woman"],
  flicker: ["horror-doll", "ghost-woman"],
  door: ["victorian-elder", "ghost-another-woman"],
  final: ["ghost-woman", "victorian-elder", "horror-doll", "ghost-another-woman"],
};

function Face({ final = false, kind = "wraith" }: { final?: boolean; kind?: FaceKind }) {
  const common = `scare-face ${final ? "scare-face-final" : ""}`;
  if (kind === "slasher") {
    return (
      <svg viewBox="0 0 240 320" className={common} aria-hidden="true">
        <defs>
          <linearGradient id="maskG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#efe7d8" /><stop offset="100%" stopColor="#8e8579" />
          </linearGradient>
          <filter id="maskRough"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.2"/></filter>
        </defs>
        <path d="M120 16 C182 16 212 66 210 128 C206 196 180 258 120 308 C60 258 34 196 30 128 C28 66 58 16 120 16 Z" fill="url(#maskG)" filter="url(#maskRough)" />
        <path d="M54 118 C72 94 100 92 120 104 C140 92 168 94 186 118 C170 112 150 114 120 128 C90 114 70 112 54 118 Z" fill="#120b0d" opacity="0.9" />
        <ellipse cx="88" cy="138" rx="18" ry="24" fill="#050203" />
        <ellipse cx="152" cy="138" rx="18" ry="24" fill="#050203" />
        <path d="M120 164 L108 200 L132 200 Z" fill="#050203" />
        <path d="M76 236 C94 220 146 220 164 236 C146 248 94 248 76 236 Z" fill="#050203" />
      </svg>
    );
  }
  if (kind === "clown") {
    return (
      <svg viewBox="0 0 240 320" className={common} aria-hidden="true">
        <defs><radialGradient id="clownSkin" cx="50%" cy="40%" r="65%"><stop offset="0%" stopColor="#f4efe7"/><stop offset="100%" stopColor="#b9aea0"/></radialGradient></defs>
        <path d="M120 12 C184 14 214 64 210 128 C206 196 180 260 120 312 C60 260 34 196 30 128 C26 64 56 14 120 12 Z" fill="url(#clownSkin)" />
        <circle cx="86" cy="126" r="10" fill="#12070a" /><circle cx="154" cy="126" r="10" fill="#12070a" />
        <circle cx="120" cy="178" r="14" fill="#8f1d2c" />
        <path d="M58 214 C82 246 158 246 182 214 C170 268 70 268 58 214 Z" fill="#12060a" />
      </svg>
    );
  }
  if (kind === "doll") {
    return (
      <svg viewBox="0 0 240 320" className={common} aria-hidden="true">
        <defs><radialGradient id="porcelain" cx="50%" cy="38%" r="65%"><stop offset="0%" stopColor="#f3eee7"/><stop offset="100%" stopColor="#b7aea3"/></radialGradient></defs>
        <path d="M120 14 C180 14 210 64 208 126 C204 194 180 258 120 310 C60 258 36 194 32 126 C30 64 60 14 120 14 Z" fill="url(#porcelain)" />
        <ellipse cx="86" cy="138" rx="18" ry="14" fill="#111" /><ellipse cx="154" cy="138" rx="18" ry="14" fill="#111" />
        <path d="M78 228 C98 212 142 212 162 228 C142 242 98 242 78 228 Z" fill="#2a0b10" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 320" className={common} aria-hidden="true">
      <defs>
        <radialGradient id="skin2" cx="50%" cy="40%" r="65%"><stop offset="0%" stopColor="#d4c7b6" /><stop offset="78%" stopColor="#4a3d38" /><stop offset="100%" stopColor="#120c0e" /></radialGradient>
        <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#ffe8e8" /><stop offset="45%" stopColor="#ff3b4d" /><stop offset="100%" stopColor="#5a0008" /></radialGradient>
      </defs>
      <path d="M120 10 C184 12 216 62 212 126 C208 196 182 262 120 314 C58 262 32 196 28 126 C24 62 56 12 120 10 Z" fill="url(#skin2)" />
      <circle cx="84" cy="136" r="5.5" fill="url(#eyeGlow)" /><circle cx="156" cy="136" r="5.5" fill="url(#eyeGlow)" />
      <path d="M62 228 C84 204 156 204 178 228 C160 256 80 256 62 228 Z" fill="#0d0306" />
    </svg>
  );
}

function Figure({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 260" className={`scare-figure ${className}`} aria-hidden="true">
      <path d="M60 6 C78 6 88 20 88 38 C88 52 82 62 72 68 L96 84 C108 92 112 108 112 126 L112 236 L92 236 L88 150 L82 250 L62 250 L60 160 L58 250 L38 250 L32 150 L28 236 L8 236 L8 126 C8 108 12 92 24 84 L48 68 C38 62 32 52 32 38 C32 20 42 6 60 6 Z" fill="#050407" />
      <circle cx="50" cy="36" r="3" fill="#c43d4f" />
      <circle cx="70" cy="36" r="3" fill="#c43d4f" />
    </svg>
  );
}

function ScareVisual({
  id,
  className = "",
  fallback,
}: {
  id: ScareId;
  className?: string;
  fallback?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const prankId = SCARE_TO_PRANK[id];
  const characterId = SCARE_TO_CHARACTER[id];
  const srcs = [
    ...SCARE_GHOSTS[id].map((g) => GHOST_ASSETS[g]),
    PRANK_ASSETS[prankId].asset,
    CHARACTERS[characterId].asset,
  ];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setFailed(false);
    setIdx(0);
  }, [id]);

  if (failed || idx >= srcs.length) {
    return <>{fallback ?? <Face kind="wraith" />}</>;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={srcs[idx]}
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
      loading="eager"
      className={`scare-asset-img ${className}`.trim()}
      onError={() => {
        if (idx < srcs.length - 1) setIdx(idx + 1);
        else setFailed(true);
      }}
    />
  );
}

export function ScareOverlay() {
  const scare = useMansion((s) => s.scare);
  const clear = useMansion((s) => s.clearScare);

  useEffect(() => {
    if (!scare) return;
    playSting(scare.id === "final" ? 1.3 : 0.75);
    const life: Record<ScareId, number> = {
      "sudden-face": 2200,
      portrait: 2600,
      shadow: 2400,
      flicker: 1800,
      door: 2400,
      final: 3200,
    };
    const t = setTimeout(clear, life[scare.id]);
    return () => clearTimeout(t);
  }, [scare, clear]);

  if (!scare) return null;
  const id: ScareId = scare.id;
  const faceByScare: Record<ScareId, FaceKind> = {
    "sudden-face": "wraith",
    portrait: "doll",
    shadow: "wraith",
    flicker: "clown",
    door: "wraith",
    final: "slasher",
  };

  return (
    <div className={`scare-overlay scare-${id}`} aria-hidden="true" key={scare.nonce}>
      {id === "sudden-face" && (
        <>
          <div className="scare-vignette" />
          <div className="scare-peek scare-peek-right">
            <ScareVisual id={id} className="scare-peek-img" fallback={<Face kind={faceByScare[id]} />} />
            <div className="scare-peek-eyes" />
          </div>
          <p className="scare-whisper">it is watching</p>
        </>
      )}

      {id === "portrait" && (
        <>
          <div className="scare-vignette scare-vignette-soft" />
          <div className="scare-wall-frame">
            <div className="scare-frame">
              <ScareVisual id={id} className="scare-frame-img" fallback={<Face kind={faceByScare[id]} />} />
            </div>
            <p className="scare-portrait-line">the portrait remembers you</p>
          </div>
        </>
      )}

      {id === "shadow" && (
        <>
          <div className="scare-vignette scare-vignette-soft" />
          <div className="scare-pass scare-pass-ahead">
            <ScareVisual id={id} className="scare-pass-img" fallback={<Figure className="scare-shadow-figure" />} />
          </div>
          <div className="scare-pass scare-pass-behind">
            <Figure className="scare-shadow-figure" />
          </div>
        </>
      )}

      {id === "flicker" && (
        <>
          <div className="scare-flicker-bg" />
          <div className="scare-strobe" />
          <div className="scare-distant">
            <ScareVisual id={id} className="scare-distant-img" fallback={<Figure />} />
          </div>
        </>
      )}

      {id === "door" && (
        <>
          <div className="scare-vignette" />
          <div className="scare-door">
            <div className="scare-door-frame">
              <div className="scare-door-void" />
              <ScareVisual id={id} className="scare-door-asset" fallback={<Figure className="scare-door-figure" />} />
              <div className="scare-door-slab" />
            </div>
          </div>
        </>
      )}

      {id === "final" && (
        <>
          <div className="scare-vignette scare-vignette-final" />
          <div className="scare-final-stage">
            <div className="scare-veins" />
            <div className="scare-final-glow" />
            <ScareVisual id={id} className="scare-final-img" fallback={<Face final kind={faceByScare[id]} />} />
            <p className="scare-final-line">IT IS ALREADY INSIDE.</p>
          </div>
        </>
      )}
    </div>
  );
}
