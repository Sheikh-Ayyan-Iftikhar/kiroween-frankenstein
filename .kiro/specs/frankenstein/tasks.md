# Tasks: Frankenstein

## Phase 1: Planning
- [ ] Review https://kiroween.devpost.com/rules
- [ ] Finalize requirements, design, tasks
- [ ] Write steering docs
- [ ] Create agent hooks in Kiro (see .kiro/hooks/README.md)

## Phase 2: Foundation
- [x] Install deps, confirm build
- [ ] Fonts (Cinzel + Inter via next/font)
- [ ] Shared UI: Button, Card, Input, Dialog, Toast, Drawer
- [ ] Public, dashboard, meeting and admin layouts

## Phase 3: Public site
- [ ] Landing hero + product demo sections
- [x] Features, Pricing
- [x] Login, Signup, Forgot password (React Hook Form + Zod)  (partial: see notes)

## Phase 4: Dashboard
- [x] Overview
- [x] Meetings list, details, edit, delete
- [x] Create meeting + instant meeting
- [x] Join, Invitations, Calendar  (partial: see notes)
- [x] Profile, Settings

## Phase 5: Meeting room
- [x] Participant grid + controls
- [ ] Chat, participants, info panels
- [ ] Mobile drawers

## Phase 6: AI features
- [x] Recognizer wrapper + transcript UI + sample mode
- [x] summarize() + Summary UI + action items
- [x] Local Q&A

## Phase 7: Premium
- [x] Speaker wrapper + audio player UI
- [ ] Gating + upgrade flow + billing page
- [ ] The Archive

## Phase 8: Admin
- [x] Overview, Users, Meetings, Subscriptions
- [x] AI Analytics, Reports, Settings  (partial: see notes)

## Phase 9: QA and deployment
- [ ] Responsive, route, a11y checks
- [ ] Run taste-skill gate on public pages (.kiro/steering/taste-skill.md)
- [ ] Production build, deploy (Vercel)
- [ ] README, demo script, demo video under 3 minutes

## Notes and gaps
- Signup uses Zod with plain state, not React Hook Form.
- No /join page; invite links open rooms directly.
- Admin has Overview (with AI usage and plan mix), Users (plan and status changes), Meetings, Platform settings. No separate Subscriptions, Analytics or Reports pages.
- Not built: landing page sections, participants panel, mobile drawers for room panels, billing page, fonts via next/font, charts via Recharts, export UI.
- Not browser-tested: build and typecheck only.
