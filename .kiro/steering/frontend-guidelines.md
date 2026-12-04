# Frontend guidelines
TypeScript strict. Server components by default; `"use client"` only for state, browser APIs and motion.
One Zustand store per feature, persisted with a versioned key. No global state for local UI.
Browser APIs only through wrappers in `src/features/*`. Forms: React Hook Form + Zod. No new dependency without a stated reason.
Every button does something. Every link lands. Empty, loading and error states are required.
