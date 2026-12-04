# Requirements: Frankenstein (Kiroween 2026, Frankenstein category)

Frontend-only prototype. No backend, database, real auth or payments. Anything simulated is labelled as simulated in the UI.

## R1 Public site
1. WHEN a visitor opens `/`, `/features` or `/pricing` THEN the system SHALL render the page with centralized plan data from `src/lib/plans.ts`.
2. The landing page SHALL demonstrate speech-to-text, AI summary and spoken summary previews.

## R2 Demo authentication
1. WHEN a user submits a documented demo account email THEN the system SHALL start a persisted session and route by role.
2. IF input is invalid THEN the system SHALL show a field-level error.
3. The UI SHALL state that authentication is a demo and not secure.

## R3 Meetings
1. WHEN a user creates a meeting THEN it SHALL get a unique ID, appear in the dashboard and meeting list, and persist after refresh.
2. Join SHALL open `/meeting/[meetingId]` for a valid ID and show an error for an unknown one.
3. Copy link SHALL copy a valid demo URL.

## R4 Meeting room
1. The room SHALL provide mic, camera, screen-share UI, chat, participants, AI and transcript panels, leave and end.
2. Every control SHALL change visible state. No inert buttons.
3. On small screens panels SHALL open as drawers.

## R5 Speech-to-text (The Whispering Room)
1. WHERE `SpeechRecognition`/`webkitSpeechRecognition` exists THEN the system SHALL offer live transcription with permission and error handling.
2. IF unsupported THEN the system SHALL offer a clearly labelled sample transcript. Sample text SHALL never be presented as live.
3. Entries SHALL carry speaker, timestamp and text, and be searchable.

## R6 Summaries (Recovered Memories)
1. Generate/regenerate SHALL derive summary, decisions and action items from the transcript in state, and label output as demo-generated.
2. Action items SHALL be completable and persisted.
3. Q&A SHALL use deterministic local processing, no fake AI API.

## R7 Spoken summary (The Creature Speaks)
1. Premium users SHALL hear the generated summary text via `speechSynthesis` with play, pause, resume, cancel, rate and voice choice.
2. Free users SHALL see a locked preview and upgrade CTA.

## R8 Billing and memory
1. Upgrade SHALL update persisted plan state. No payment gateway.
2. The Archive SHALL search past meetings, summaries, decisions and tasks.

## R9 Admin
1. Admin routes SHALL be a separate layout, reachable by admin role only.
2. Suspend/activate, plan changes and settings SHALL update persisted demo state.

## R10 Quality
1. WCAG-minded: keyboard, focus, labels, contrast, reduced motion.
2. Responsive at 390, 768, 1024, 1440.
3. `npm run build` and `npm run typecheck` pass. No console errors, dead buttons or broken links.
