"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types";

export interface Invite { id: string; title: string; from: string; when: string; status: "pending" | "accepted" | "declined" }
const others: [string, string, "free" | "premium", "active" | "suspended"][] = [
  ["Ari Okafor", "ari@example.test", "premium", "active"], ["Noor Rahman", "noor@example.test", "free", "active"], ["Dev Patel", "dev@example.test", "free", "active"],
  ["Lena Voss", "lena@example.test", "premium", "active"], ["Tomas Reyes", "tomas@example.test", "free", "suspended"], ["Iris Chen", "iris@example.test", "free", "active"],
];
const seedUsers: User[] = [
  { id: "u-demo", name: "Mina Hart", email: "user@frankenstein.demo", role: "user", plan: "free", status: "active" },
  { id: "u-admin", name: "Victor Vale", email: "admin@frankenstein.demo", role: "admin", plan: "premium", status: "active" },
  ...others.map(([name, email, plan, status], i): User => ({ id: `u-${i}`, name, email, role: "user", plan, status })),
];
const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString();

interface M {
  users: User[]; invites: Invite[];
  settings: { meetingLimit: number; voice: boolean };
  prefs: { reducedMotion: boolean; notifications: boolean; aiDefault: boolean };
  patchUser: (id: string, p: Partial<User>) => void; addUser: (u: User) => void;
  setInvite: (id: string, s: Invite["status"]) => void;
  setSettings: (p: Partial<M["settings"]>) => void; setPrefs: (p: Partial<M["prefs"]>) => void;
}
export const useMeta = create<M>()(persist((set) => ({
  users: seedUsers,
  invites: [
    { id: "i1", title: "Design review", from: "Ari Okafor", when: day(1), status: "pending" },
    { id: "i2", title: "Sprint retro", from: "Noor Rahman", when: day(3), status: "pending" },
    { id: "i3", title: "Customer call prep", from: "Lena Voss", when: day(5), status: "pending" },
  ],
  settings: { meetingLimit: 25, voice: true },
  prefs: { reducedMotion: false, notifications: true, aiDefault: true },
  patchUser: (id, p) => set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, ...p } : u)) })),
  addUser: (u) => set((s) => ({ users: [...s.users, u] })),
  setInvite: (id, st) => set((s) => ({ invites: s.invites.map((i) => (i.id === id ? { ...i, status: st } : i)) })),
  setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
  setPrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),
}), { name: "frankenstein-meta" }));
