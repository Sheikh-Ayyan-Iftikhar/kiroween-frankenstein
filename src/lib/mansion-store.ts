"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ENVIRONMENTS, PRANK_ASSETS, type HorrorPrankAssetId } from "./horror-assets";

export type ScareId = "sudden-face" | "portrait" | "shadow" | "flicker" | "door" | "final";

export interface ScareDefinition {
  id: ScareId;
  at: number;
  label: string;
  prankAssetId: HorrorPrankAssetId;
  asset: string;
}

export const SCARES: ScareDefinition[] = [
  { id: "sudden-face", at: 0.17, label: "Something in the corridor", prankAssetId: "sudden-face", asset: PRANK_ASSETS["sudden-face"].asset },
  { id: "portrait", at: 0.32, label: "The portrait is watching", prankAssetId: "haunted-portrait", asset: PRANK_ASSETS["haunted-portrait"].asset },
  { id: "shadow", at: 0.46, label: "A shadow behind you", prankAssetId: "shadow-behind", asset: PRANK_ASSETS["shadow-behind"].asset },
  { id: "flicker", at: 0.6, label: "The lights go out", prankAssetId: "flickering-entity", asset: PRANK_ASSETS["flickering-entity"].asset },
  { id: "door", at: 0.73, label: "The door was closed", prankAssetId: "unexpected-door", asset: PRANK_ASSETS["unexpected-door"].asset },
  { id: "final", at: 0.91, label: "It is already inside", prankAssetId: "final-monster", asset: PRANK_ASSETS["final-monster"].asset },
];

export const CHAPTERS = [
  {
    id: "entrance",
    sceneId: "mansion-exterior",
    label: "The Abandoned Entrance",
    eyebrow: "Chapter I",
    title: "The house has been waiting.",
    copy: "A gate left open. A path swallowed by fog. Somebody built this place to keep a conversation alive long after the speakers were gone.",
    asset: ENVIRONMENTS["mansion-exterior"],
  },
  {
    id: "corridor",
    sceneId: "blood-corridor",
    label: "The Blood-Stained Corridor",
    eyebrow: "Chapter II",
    title: "Something walked here before you.",
    copy: "The walls remember raised voices. The floor remembers the rest. Keep moving. The corridor is longer than it looks.",
    asset: ENVIRONMENTS["blood-corridor"],
  },
  {
    id: "gallery",
    sceneId: "portrait-gallery",
    label: "The Gallery of Forgotten Faces",
    eyebrow: "Chapter III",
    title: "They remember every meeting.",
    copy: "Founders, witnesses, the ones who signed and the ones who did not. Every portrait has a minute attached to its name.",
    asset: ENVIRONMENTS["portrait-gallery"],
  },
  {
    id: "library",
    sceneId: "whispering-library",
    label: "The Whispering Library",
    eyebrow: "Chapter IV",
    title: "Every word leaves a trace.",
    copy: "Transcripts stacked like old ledgers. Decisions shelved in the dark. Ask the house a question and it answers with what was actually said.",
    asset: ENVIRONMENTS["whispering-library"],
  },
  {
    id: "chamber",
    sceneId: "meeting-chamber",
    label: "The Haunted Meeting Chamber",
    eyebrow: "Chapter V",
    title: "Where the dead make decisions.",
    copy: "The table is set. The candles are lit. Frankenstein still runs the meeting, still recovers the action items, still reads the summary back in a voice that is almost human.",
    asset: ENVIRONMENTS["meeting-chamber"],
  },
  {
    id: "ai",
    sceneId: "final-ai-chamber",
    label: "The Final AI Chamber",
    eyebrow: "Chapter VI",
    title: "Frankenstein is awake.",
    copy: "No model leaves this room. The transcript is processed locally, the decisions are pulled from the words, and the house keeps a copy of everything.",
    asset: ENVIRONMENTS["final-ai-chamber"],
  },
] as const;

interface Scare {
  id: ScareId;
  nonce: number;
}

interface MansionState {
  progress: number;
  chapter: number;
  scaresEnabled: boolean;
  soundEnabled: boolean;
  reducedMotion: boolean;
  scare: Scare | null;
  fired: ScareId[];
  setProgress: (p: number) => void;
  setChapter: (c: number) => void;
  setScaresEnabled: (v: boolean) => void;
  setSoundEnabled: (v: boolean) => void;
  setReducedMotion: (v: boolean) => void;
  triggerScare: (id: ScareId) => void;
  clearScare: () => void;
  resetJourney: () => void;
}

export const useMansion = create<MansionState>()(
  persist(
    (set, get) => ({
      progress: 0,
      chapter: 0,
      scaresEnabled: true,
      soundEnabled: false,
      reducedMotion: false,
      scare: null,
      fired: [],
      setProgress: (progress) => set({ progress }),
      setChapter: (chapter) => set({ chapter }),
      setScaresEnabled: (scaresEnabled) => set({ scaresEnabled, scare: scaresEnabled ? get().scare : null }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      triggerScare: (id) => {
        const s = get();
        if (!s.scaresEnabled || s.fired.includes(id)) return;
        set({ fired: [...s.fired, id], scare: { id, nonce: Date.now() } });
      },
      clearScare: () => set({ scare: null }),
      resetJourney: () => set({ progress: 0, chapter: 0, fired: [], scare: null }),
    }),
    {
      name: "frankenstein-mansion",
      skipHydration: true,
      partialize: (s) => ({ scaresEnabled: s.scaresEnabled, soundEnabled: s.soundEnabled }),
    },
  ),
);
