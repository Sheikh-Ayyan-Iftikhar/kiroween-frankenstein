# Design: Frankenstein

## Stack
Next.js (App Router), TypeScript, Tailwind v4 (tokens in `src/app/globals.css`), Framer Motion, Zustand + `persist` (localStorage), React Hook Form + Zod, Recharts, lucide-react. shadcn/ui components are added on demand.

## Routes
Public: `/`, `/features`, `/pricing`, `/login`, `/signup`, `/forgot-password`, `/join`.
User: `/dashboard`, `/dashboard/{meetings,meetings/create,invitations,calendar,memories,billing,profile,settings}`.
Meeting: `/meeting/[meetingId]` and `/transcript`, `/summary`, `/voice-summary`.
Admin: `/admin`, `/admin/{users,meetings,subscriptions,analytics,reports,settings}`.

## State (Zustand, one store per feature, persisted)
auth, meetings, invitations, transcript, summary, notifications, admin. Plan gating through `canUse()` in `src/lib/plans.ts`.

## Data flow (the one story)
transcript entries -> `summarize(entries)` (pure, deterministic) -> Summary (decisions, action items, moments) -> `speak(summary.short)` via SpeechSynthesis. Q&A reads the same Summary and transcript.

## Browser APIs
`src/features/transcription/recognizer.ts` and `src/features/text-to-speech/speaker.ts` wrap the APIs with capability checks and typed errors. UI never touches `window.SpeechRecognition` directly.

## Layouts
Public shell, dashboard shell (sidebar, topbar, drawer on mobile), meeting shell (full-bleed), admin shell (distinct chrome).

## Data models
See `src/types/index.ts`.

## Honesty rules
Demo auth, demo payments, sample transcript and local "AI" are labelled in the UI.
