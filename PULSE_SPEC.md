# PULSE Social Platform Specification

## Product Identity
- **Name:** PULSE
- **Tagline:** "What happens now"
- **Domain:** `pulse.social`
- **Launch Markets:** US, Canada, UK, Australia
- **Mission:** Restore authenticity to social networking through verified human participation, strict chronology, and durable user data ownership.

## Core Concept
PULSE is a chronological, real-time social network for verified humans only. The platform avoids algorithmic ranking and synthetic engagement, and prioritizes intentional consumption and transparent moderation.

## Core Principles
1. **Radical Authenticity** — identity verification required.
2. **Chronological Truth** — content appears in posting order.
3. **Data Dignity** — users can export/delete data at any time.
4. **Friction by Design** — reduced compulsive interaction patterns.
5. **Transparency** — explain all moderation actions; no shadowbans.

## Design System

### Color Tokens
- Void Black `#0A0A0F`
- Deep Space `#12121A`
- Charcoal `#1E1E2E`
- Steel `#4B5563`
- Cloud `#9CA3AF`
- Mist `#E5E7EB`
- Pure White `#FFFFFF`
- Pulse Red `#FF3B30`
- Signal Teal `#00D4AA`
- Electric Indigo `#6366F1`
- Alert Amber `#F59E0B`

### Typography, Spacing, Radius, Shadow, Motion
- **Typeface:** Inter
- **Display weight:** 700–800; **Body:** 400–600
- **Scale:** 12px micro to 48px display
- **Spacing base:** 4px (4px to 96px range)
- **Radius tokens:** 0, 4, 8, 12, 16, 9999px
- **Shadows:** none, subtle float/raise/hover, red/teal glow accents
- **Motion durations:** 0ms–2000ms; easings include linear, ease-out, ease-in-out, spring
- **Core animations:** fade-in, slide-up, scale-pop, shake, pulse-ring, skeleton-shimmer

## Layout Model
- **Desktop:** 280px left sidebar, 600px center feed, 320px right sidebar
- **Tablet:** 72px icon sidebar + feed
- **Mobile:** sticky header + stacked content + fixed 64px bottom nav with elevated create button
- **Z-index scale:** 0, 10, 100, 200, 300, 400, 500, 9999

## Major UI Component Families
- Navigation: left sidebar, mobile bottom nav, create button, notification badges
- Feed: moment cards, media grids, engagement bar, quick reply
- Composer: create moment modal, mentions/hashtags, media/link previews, privacy selector
- Profile: cover/header, avatar, follow/message controls, metadata, stats/tabs
- Messaging: conversation list, chat bubbles, reactions, typing/read states

## Page Architecture
- `/` Home Feed
- `/@username` Profile
- `/moment/id` Moment Detail
- `/notifications` Notifications
- `/messages` Messaging
- `/settings` Settings

## Real-Time Event Contract
- Connection lifecycle: auth-gated connect, heartbeat, exponential reconnect, disconnect on logout/expiry
- Events: `moment:new`, `moment:update`, `moment:delete`, `pulse:new`, `reply:new`, `notification:new`, `message:new`, `typing:start`, `typing:stop`, `user:status`
- Optimistic interactions must update immediately and rollback on failure.

## Authentication & Identity
- Signup: email/password, Google, Apple
- Email verification via code
- Username constraints: 3–20 chars, lowercase alphanumeric + underscore, unique/indexed
- Progressive verification levels:
  - Level 0: read-only
  - Level 1: email verified (posting + limited messages)
  - Level 2: phone verified (full messaging + live)
  - Level 3: ID verified (verified badge + expanded privileges)
- Security: 2FA, device/session management, suspicious activity detection, rate-limited auth

## Moderation & Trust
- Automated detection + post-publish escalation
- User reporting with categorized workflows
- Enforcement: content labels/removal, temporary/permanent account actions, appeals
- Transparency: user-visible reasons + periodic transparency reports

## Technical Stack
- **Frontend:** Next.js 14 App Router, TypeScript strict, Tailwind, Zustand, React Query, React Hook Form + Zod, Framer Motion
- **Backend:** Firebase Auth, Firestore, Storage, Cloud Functions (Node 18), Hosting
- **Data lifecycle:** soft delete/hard delete windows, backup retention, logs retention
- **Targets:** FCP <1.5s, TTI <3.5s, API <200ms p95, real-time latency <100ms

## Monetization
- Pulse+ subscriptions (monthly/yearly)
- Creator economy: tips and fan subscriptions via Stripe Connect

## Launch Readiness
- Accessibility, security, load, moderation, legal docs, support operations, monitoring, incident response
- Staged launch (invite-only then public) with iterative hardening

## User & Social Graph System
- User profile model with identity/media/settings/cached counters
- Follow + friend systems with request/accept states
- Messaging architecture with requests, read receipts, presence, and typing
- Blocking model enforced at query/rules level
- Search by indexed username/display name

## Shareable Identity & URL Consistency
- User profile URLs: `https://pulse.social/@username` (or `/u/username` alias)
- Post URLs: `https://pulse.social/@username/post/postId`
- Username history/redirect policy for anti-impersonation handling
- Dynamic OG metadata for profile/post sharing

## Quality & Reliability Requirements
- No dead buttons, placeholders, or silent failures
- Explicit loading/success/error/disabled states for all interactions
- Try/catch structured async handling with user-friendly errors
- Prevent double submits and race conditions
- Listener cleanup, pagination, lazy loading, index-friendly query patterns
- Enforce security rules for all write operations

## Production QoL Refinement Pass
- **Do not rebuild working backend unnecessarily**
- Remove all demo/fake data artifacts
- Add robust localStorage-backed settings layer (no extra backend writes)
- Improve live connection state UX: connected/reconnecting/offline
- Add optional low-data mode and storage-conscious message retention patterns
- Add practical QoL interactions: copy/edit/delete (where allowed), unread markers, shortcuts, tooltips, scroll memory
- Add non-intrusive optional side mini-browser panel (sandboxed iframe, toggleable/resizable, graceful fallback)
- Maintain compatibility and stability while improving polish and responsiveness

## Definition of Done
Platform is complete only when every visible interaction is functional, backend-connected where required, real-time behavior is reliable, security/privacy constraints are enforced, and no broken routes or placeholder artifacts remain.
