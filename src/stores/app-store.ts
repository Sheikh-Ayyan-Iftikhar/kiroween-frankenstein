"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Meeting, TranscriptEntry, Summary } from "@/types";

export const NO_ENTRIES: TranscriptEntry[] = [];
export interface Chat { who: string; text: string; at: string }
export const NO_CHAT: Chat[] = [];
const seed: Meeting[] = [{
  id: "demo-launch", title: "Beta launch planning", description: "Lock the beta plan.", startsAt: new Date(Date.now() + 36e5).toISOString(),
  durationMin: 30, type: "planning", privacy: "invite-only", aiAssistant: true, hostId: "u-demo", participantIds: [], status: "upcoming",
}];

interface S {
  meetings: Meeting[]; transcripts: Record<string, TranscriptEntry[]>; summaries: Record<string, Summary>; chats: Record<string, Chat[]>;
  addMeeting: (m: Meeting) => void; updateMeeting: (id: string, p: Partial<Meeting>) => void; deleteMeeting: (id: string) => void; setStatus: (id: string, s: Meeting["status"]) => void;
  addEntry: (id: string, e: TranscriptEntry) => void; setEntries: (id: string, e: TranscriptEntry[]) => void;
  setSummary: (s: Summary) => void; toggleItem: (mid: string, itemId: string) => void; addChat: (id: string, c: Chat) => void;
}
export const useApp = create<S>()(persist((set) => ({
  meetings: seed, transcripts: {}, summaries: {}, chats: {},
  addMeeting: (m) => set((s) => ({ meetings: [m, ...s.meetings] })),
  updateMeeting: (id, p) => set((s) => ({ meetings: s.meetings.map((m) => (m.id === id ? { ...m, ...p } : m)) })),
  deleteMeeting: (id) => set((s) => ({ meetings: s.meetings.filter((m) => m.id !== id) })),
  setStatus: (id, st) => set((s) => ({ meetings: s.meetings.map((m) => (m.id === id ? { ...m, status: st } : m)) })),
  addEntry: (id, e) => set((s) => ({ transcripts: { ...s.transcripts, [id]: [...(s.transcripts[id] ?? []), e] } })),
  setEntries: (id, e) => set((s) => ({ transcripts: { ...s.transcripts, [id]: e } })),
  setSummary: (sm) => set((s) => ({ summaries: { ...s.summaries, [sm.meetingId]: sm } })),
  toggleItem: (mid, itemId) => set((s) => {
    const sm = s.summaries[mid]; if (!sm) return s;
    return { summaries: { ...s.summaries, [mid]: { ...sm, actionItems: sm.actionItems.map((a) => (a.id === itemId ? { ...a, done: !a.done } : a)) } } };
  }),
  addChat: (id, c) => set((s) => ({ chats: { ...s.chats, [id]: [...(s.chats[id] ?? []), c] } })),
}), { name: "frankenstein-app" }));
