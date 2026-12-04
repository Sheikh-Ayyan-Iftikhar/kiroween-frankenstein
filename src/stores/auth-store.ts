"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, PlanId } from "@/types";
import { useMeta } from "./meta-store";

// Demo-only auth: no passwords, no security. Never describe this as secure.
export const DEMO_ACCOUNTS: User[] = [
  { id: "u-demo", name: "Mina Hart", email: "user@frankenstein.demo", role: "user", plan: "free", status: "active" },
  { id: "u-admin", name: "Victor Vale", email: "admin@frankenstein.demo", role: "admin", plan: "premium", status: "active" },
];

interface AuthState {
  user: User | null;
  loginAs: (u: User) => void; logout: () => void;
  setPlan: (plan: PlanId) => void; updateProfile: (name: string, email: string) => void;
}
export const useAuth = create<AuthState>()(persist((set, get) => ({
  user: null,
  loginAs: (u) => set({ user: u }),
  logout: () => set({ user: null }),
  setPlan: (plan) => { const u = get().user; if (u) { set({ user: { ...u, plan } }); useMeta.getState().patchUser(u.id, { plan }); } },
  updateProfile: (name, email) => { const u = get().user; if (u) { set({ user: { ...u, name, email } }); useMeta.getState().patchUser(u.id, { name, email }); } },
}), { name: "frankenstein-auth" }));

export function tryLogin(email: string): { user?: User; error?: string } {
  const u = useMeta.getState().users.find((x) => x.email === email.trim().toLowerCase());
  if (!u) return { error: "No account uses that email. Use a demo account or sign up." };
  if (u.status === "suspended") return { error: "This demo account is suspended by an admin." };
  return { user: u };
}
