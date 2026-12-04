"use client";
import { create } from "zustand";
import { useMeta } from "./meta-store";
export const useToast = create<{ items: { id: number; msg: string }[]; push: (m: string) => void }>((set) => ({
  items: [],
  push: (msg) => { if (!useMeta.getState().prefs.notifications) return; const id = Math.random(); set((s) => ({ items: [...s.items, { id, msg }] })); setTimeout(() => set((s) => ({ items: s.items.filter((i) => i.id !== id) })), 3200); },
}));
