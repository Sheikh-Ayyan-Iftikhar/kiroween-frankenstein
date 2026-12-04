# Frankenstein
Every meeting leaves a trace. A frontend-only AI meeting platform prototype for Kiroween 2026 (Frankenstein category): meeting room, speech-to-text, local summaries and action items, spoken recaps.

Everything runs in the browser. Auth, payments and "AI" are simulated and labelled as such.

## Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm run typecheck
```

## Demo accounts (demo only, not secure)
- user@frankenstein.demo: Free user, opens /dashboard
- admin@frankenstein.demo: Super Admin, opens /admin
- Or sign up at /signup (stored in this browser only). No passwords exist.

## Try the workflow
Log in, create a meeting, copy its link, open the room, load the sample transcript (or use live transcription in Chrome/Edge), generate a summary, tick action items, upgrade on the Spoken recap tab and press Play. As admin, suspend a user or change a plan, then log in as that user.

## Status
Working: login/signup/forgot-password demos, role-based user and admin navigation, user overview with search and filters, meeting create/edit/cancel/delete, invitations (demo data), calendar, The Archive, profile and settings, meeting room, transcript (live or sample), local summary and Q&A, premium spoken recap, plans, admin overview/users/meetings/settings. Gaps: see the bottom of `.kiro/specs/frankenstein/tasks.md`. Verified by build and typecheck only, not in a browser.

## Kiro
Specs, steering and hooks live in `.kiro/` (never ignored). Hooks are created in Kiro; see `.kiro/hooks/README.md`.

## License
MIT
