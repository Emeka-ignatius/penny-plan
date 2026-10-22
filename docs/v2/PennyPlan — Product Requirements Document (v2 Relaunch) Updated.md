# PennyPlan — Product Requirements Document (v2 Relaunch)

Oct 15, 2026 · @Ignatius Emeka

## 1. Overview

PennyPlan v2 is a non-custodial expense diary for people with low and irregular incomes: it records, categorises and explains spending across every bank, wallet, cash, POS cash-out and ajo contribution, with as little typing as possible. It never holds, moves, saves or lends money.

### 1.1 Product position

- **What it is:** a record-keeping and insight tool. Users log what they spent; PennyPlan organises it and tells them what it means.
- **What it is not:** a bank, wallet, savings product, payment app or lender. No user funds touch PennyPlan at any point. This is a hard product rule, not a phase-1 limitation.
- **The wedge:** one diary across all of a user's money, captured by voice, WhatsApp, receipt photo or forwarded bank alert, and explained in plain English or Pidgin.
- **Primary market:** Nigeria first (Lagos and other urban/peri-urban areas), then Ghana, Kenya and similar SMS/mobile-money markets.

### 1.2 Goals (first 6 months after relaunch)

1. Cut the effort of logging: at least 60% of entries captured without typing a full form.
2. Build the logging habit: D30 retention of 15% or more (finance-app benchmark is about 8–11%).
3. Make insights useful for irregular income: daily safe-to-spend and weekly summaries that users act on.
4. Prove institutional demand: at least 3 cooperatives, employers or MFBs running PennyPlan for their members/staff, at least 1 paying.
5. Keep it cheap to run: track AI/OCR/messaging cost per monthly active user from day one.

### 1.3 Non-goals

- Holding, transferring or collecting money, including ajo/esusu contributions (PennyPlan only records them).
- Lending, credit scoring sold to third parties, or selling raw personal data.
- Investment or savings products of our own.
- Native iOS/Android apps in phase 1 (the PWA comes first; an Expo Android app follows in phase 2).
- Direct bank-account linking via open banking in phase 1 (deferred until a licensed aggregator is live).

## 2. Users and personas

PennyPlan is designed for the user with the least: a cheap Android phone, patchy data, irregular income and money spread across several channels. If it works for them, it works for everyone above them.

| Persona | Income pattern | Money channels | Constraints | What they need from PennyPlan |
| --- | --- | --- | --- | --- |
| **Ada, market trader** | Daily, irregular | Cash, OPay/PalmPay, POS, weekly ajo | Busy hands, prefers voice, Pidgin/Igbo | Log by voice or WhatsApp in seconds; know if today was a good or bad day |
| **Tunde, junior staff / rider** | Monthly or weekly, small | One bank app, transfers, airtime, transport cash | 2 GB-RAM phone, limited data | Know how much is safe to spend until next pay; see where transport and airtime go |
| **Chioma, student** | Allowance plus side gigs | Kuda/bank transfers, cash | Data-sensitive, social-media native | Simple tracking, streaks, shareable weekly recap |
| **Mama Bisi, ajo organiser** | Mixed | Cash and transfers from 10–30 members | Keeps records in a notebook today | Record who has contributed, who is due a payout, send reminders (no funds held) |
| **Org admin (cooperative, employer, MFB)** | n/a | n/a | Must not see individual diaries | Onboard members, see anonymised aggregate wellness reports |

**Design rules that follow from these personas**

- Daily and weekly views come before monthly ones; nothing assumes a fixed salary.
- Every core action works on a 2 GB-RAM Android phone over 3G, and offline.
- Language is plain, local and non-judgmental; overspending is shown, never shamed.
- Categories match Nigerian life: airtime/data, transport (bus, keke, okada, ride-hailing), food, "money given" (family support, gifts), POS/bank charges, ajo/contributions, rent, school fees, church/mosque giving, business stock.

## 3. Scope and feature requirements

The build runs in three phases: Phase 1 rebuilds the web app/PWA around zero-typing capture; Phase 2 adds receipt OCR, ajo groups and the Android app; Phase 3 adds bank-data import and B2B scale features. Priority P0 = must ship in Phase 1.

| ID | Feature | Phase | Priority |
| --- | --- | --- | --- |
| F1 | Auth and onboarding (Auth0) | 1 | P0 |
| F2 | Quick manual entry | 1 | P0 |
| F3 | Offline-first PWA and sync | 1 | P0 |
| F4 | WhatsApp logging (text) | 1 | P0 |
| F5 | Voice logging | 1 | P0 |
| F6 | Forwarded bank-alert parsing | 1 | P1 |
| F7 | Categories, accounts and budgets | 1 | P0 |
| F8 | Insights and AI assistant | 1 | P0 |
| F9 | Notifications and nudges (queue-based) | 1 | P0 |
| F10 | Habit and gamification | 1 | P1 |
| F11 | Receipt photo / OCR | 2 | P1 |
| F12 | Ajo/esusu and group tracking | 2 | P1 |
| F13 | Organisations (B2B2C) | 2 | P1 |
| F14 | Freemium billing | 2 | P2 |
| F15 | Data export and account deletion | 1 | P0 |
| F16 | Android app (Expo) with SMS parsing | 2–3 | P2 |
| F17 | Bank-data import via licensed aggregator | 3 | P3 |

### F1. Auth and onboarding

- Auth0 (existing tenant) with phone-number OTP and Google sign-in; email/password optional.
- NestJS validates Auth0 JWTs (RS256, JWKS); the app keeps its own `users` row keyed by Auth0 `sub`.
- Onboarding asks only: name, preferred language (English, Pidgin, Yoruba, Igbo, Hausa), income pattern (daily / weekly / monthly / irregular), main money channels.
- **Acceptance:** a new user logs their first expense within 60 seconds of signing up; onboarding has no more than 4 screens.

### F2. Quick manual entry

- One-tap add with a single smart text field: "airtime 500", "bus 300 yesterday", "gave mum 5k".
- Parser handles amounts like 5k, 2.5k, ₦1,500, "two thousand"; defaults to today and the last-used account.
- Fields: amount, category, account/channel, date, note, optional counterparty. Income entries supported the same way.
- **Acceptance:** 90% of a test set of 200 real Nigerian phrases parse to correct amount and category without editing.

### F3. Offline-first PWA and sync

- Entries are created with client UUIDs, stored in IndexedDB and synced through an outbox when online.
- Server de-duplicates by client UUID and a dedupe hash; last write wins on edits.
- App shell under 1 MB (gzipped JS for first load target under 200 KB); installable; web push where supported.
- **Acceptance:** a user can log 20 entries in airplane mode, reconnect, and see all 20 on another device with no duplicates.

### F4. WhatsApp logging

- Users link their WhatsApp number once; then they message the PennyPlan number in free text, e.g. "rice 4500 shoprite".
- Backend receives the WhatsApp Cloud API webhook, parses, saves the entry and replies with a confirm card (amount, category, Edit / Undo buttons).
- Supported commands: today, this week, balance/safe-to-spend, undo, help.
- Daily reminders via WhatsApp are opt-in only (each template message costs money).
- **Acceptance:** median time from message to saved entry under 5 seconds; undo works within 10 minutes.

### F5. Voice logging

- Record a voice note in the PWA or send one on WhatsApp; speech-to-text, then the same parser as F2.
- Languages in order: Nigerian English, Pidgin, Yoruba, Igbo, Hausa. Number words normalised ("two thousand five hundred" = 2500).
- Always shows a confirm card before saving; low-confidence results ask the user to choose.
- **Acceptance:** 85% amount accuracy on a test set of 100 Nigerian-English/Pidgin voice notes before launch.

### F6. Forwarded bank-alert parsing

- Users paste, share or forward a debit/credit alert (SMS text, email alert, WhatsApp forward).
- Deterministic parsers per bank/wallet format (start with the top 8: Access, GTBank, First Bank, Zenith, UBA, Kuda, OPay, Moniepoint), LLM fallback for unknown formats.
- Extracts amount, direction, date, counterparty, bank charges; merges with an existing manual entry if it matches.
- **Acceptance:** 95% correct amount and direction on a test set of 300 real alerts.

### F7. Categories, accounts and budgets

- Default Nigerian category set (Section 2) plus custom categories; sub-categories optional.
- Accounts represent channels: each bank, each wallet, cash, ajo. No balances are pulled from banks; users can set an opening balance manually.
- Budgets per category per week or month, plus a daily **safe-to-spend** figure based on expected income and remaining budget.
- **Acceptance:** a user with irregular income can set a weekly budget without entering a monthly salary.

### F8. Insights and AI assistant

- Home screen: today's spend, safe-to-spend, this week vs last week, top 3 categories.
- Weekly digest (in-app and optional WhatsApp): one summary, one pattern, one practical tip, in the user's language.
- Chat assistant answers questions about the user's own data ("how much did I spend on transport this month?"), using structured queries, not raw data dumps to the model.
- Tone rules: never shaming; no financial-product recommendations except clearly labelled partner offers (Phase 2+).
- **Acceptance:** assistant answers to numeric questions match the database exactly in a test set of 50 questions.

### F9. Notifications and nudges

- Replace the current cron jobs with a queue: per-user scheduled and event-triggered jobs.
- Keep existing nudges: daily log reminder, overspending alert per budget, weekly savings/under-budget message.
- Make reminders behaviour-based (e.g. remind at the time the user usually logs, skip if they already logged today).
- Channels: web push, in-app, email, WhatsApp (opt-in). Quiet hours and per-type opt-out.
- **Acceptance:** no user receives the same reminder twice in a day; jobs are idempotent and retried on failure.

### F10. Habit and gamification

- Logging streaks, weekly "logged 5 of 7 days" badge, 7-day starter challenge.
- Shareable weekly recap card (image) that hides exact amounts by default.
- Rewards the habit of logging, not spending less.

### F11. Receipt photo / OCR (Phase 2)

- Photo or screenshot upload; compressed on device; stored in S3; processed by a queue worker with a vision model returning schema-validated JSON.
- Produces one entry with total, merchant and date, optionally line items; user confirms.
- Free-tier daily scan quota; duplicate images detected by hash.

### F12. Ajo/esusu and group tracking (Phase 2)

- Organiser creates a group: members, contribution amount, frequency, payout order.
- Members mark contributions as paid (or organiser marks); reminders before due dates; payout schedule view.
- Record-keeping only. No money is collected, held or paid out by PennyPlan, and the UI must say so.

### F13. Organisations / B2B2C (Phase 2)

- An organisation (cooperative, employer, MFB, NGO) invites members via link or code.
- Org admin dashboard shows only anonymised aggregates over groups of at least 10 users (e.g. average logging rate, category mix, % under budget).
- A user can choose to share a summary report with their org; individual diaries are never visible by default.

### F14. Freemium billing (Phase 2)

- Free: unlimited manual, WhatsApp and voice logging; basic insights.
- Premium (target ₦500–₦1,500/month): unlimited receipt scans, unlimited assistant chats, exports, group features. Payment via a Nigerian processor (Paystack or Flutterwave) for the subscription only.

### F15. Data export and account deletion

- Export all entries as CSV/PDF; delete account and all data from settings, completed within 30 days.
- Required for NDPA compliance and app-store rules.

### F16–F17. Later phases

- **F16:** Expo (React Native) Android app in its own repo, using the client generated from the API's OpenAPI spec; home-screen widget; on-device SMS alert parsing subject to Google Play SMS-permission approval.
- **F17:** Import bank transactions through a CBN-licensed open-banking aggregator once Nigerian open banking is live. Not on the critical path.

## 4. System architecture and technical constraints

PennyPlan v2 is two separate apps in **two separate Git repositories**: a Next.js PWA (`pennyplan-web`) and a NestJS API (`pennyplan-api`), on the existing PostgreSQL database and Auth0 tenant. All slow or costly work (speech-to-text, OCR, LLM calls, notifications) runs in queue workers, never inside a request.

### 4.1 Fixed decisions

| Area | Decision |
| --- | --- |
| Frontend | Next.js (App Router) + React + TypeScript, PWA (Workbox), TanStack Query for server state, Redux Toolkit for local/offline state |
| Backend | NestJS + TypeScript, modular monolith (split services only when load requires) |
| Database | Existing PostgreSQL via Prisma; migrations must be additive and backward-compatible with live data |
| Auth | Existing Auth0 tenant; API validates JWT via JWKS; roles: user, org\_admin, admin |
| Queues | BullMQ on Redis (replaces all cron jobs; a single scheduler only enqueues) |
| Storage | AWS S3 for voice notes, receipt images, exports; lifecycle rules expire raw media |
| Messaging | WhatsApp Cloud API (webhook into the API), web push, email |
| AI | Speech-to-text, LLM and vision model behind one internal `ai` interface so providers can be swapped |
| Infra | Docker; CI/CD with lint, typecheck, tests and preview deploys; Sentry + OpenTelemetry |

### 4.2 Two repositories: frontend and backend

Frontend and backend live in separate repositories so each is built, deployed, debugged and owned on its own: a UI problem is fixed in the web repo, an API or data problem in the API repo. Neither repo imports code from the other; they talk only over the versioned HTTP API.

| Repo | Contains | Deploys |
| --- | --- | --- |
| `pennyplan-web` | Next.js PWA, service worker, offline outbox, generated API client, UI tests | Its own pipeline and hosting |
| `pennyplan-api` | NestJS API, queue workers, Prisma schema and migrations, WhatsApp webhook, OpenAPI spec | Its own pipeline, Docker on AWS |

- **The API contract is the boundary.** `pennyplan-api` owns all request/response schemas (zod/DTOs) and publishes an OpenAPI spec with every release. `pennyplan-web` generates its typed client and types from that spec; no hand-copied types.
- **Small logic is duplicated on purpose, not shared.** The amount/phrase parser runs on the API; the web app may keep a light copy for instant offline previews, tested against the same phrase set.
- **Versioning:** routes live under `/v1`; breaking changes go to `/v2` or behind a flag, so the two repos can release independently.
- **Separate everything else too:** CI/CD, environment files, issues, releases and a root `CLAUDE.md` in each repo.
- **Local development:** the web app points at a running API via `NEXT_PUBLIC_API_URL`; the API repo includes a docker-compose for Postgres and Redis.
- The folder structure inside each repo is left to the implementation plan.

### 4.3 Backend modules

| Module | Responsibility |
| --- | --- |
| `auth` | Auth0 JWT guard, user provisioning, roles |
| `users` | Profile, language, income pattern, preferences, consent records |
| `ledger` | Entries (expense/income), accounts, categories, dedupe, sync endpoint |
| `capture` | Turns raw input (text, voice, alert, receipt) into a draft entry |
| `budgets` | Budgets, safe-to-spend calculation |
| `insights` | Summaries, weekly digest, AI assistant (tool-calling over structured queries) |
| `notifications` | Scheduling, delivery, quiet hours, opt-outs |
| `whatsapp` | Webhook, number linking, message templates, replies |
| `groups` | Ajo/esusu record-keeping (Phase 2) |
| `orgs` | Organisations, invites, aggregate reports (Phase 2) |
| `billing` | Subscription only, via Paystack/Flutterwave (Phase 2) |
| `ai` | Provider adapters, PII stripping, cost tracking, quotas |

### 4.4 Capture pipeline

Every input channel ends in the same place: a draft entry the user confirms. Cheap deterministic parsing always runs first; models are used only when it fails or confidence is low.

&#91;embedded content: capture pipeline · 4 inputs, 1 decision\]

Voice notes and receipts are stored in S3 first; the queue holds only a reference. User corrections on the confirm card are saved as labelled examples to improve the parsers.

## 5. Data model and API outline

The data model centres on an append-friendly `entries` table that records where each entry came from and how confident the capture was. The implementation plan must map these to the existing schema and add only what is missing, through additive Prisma migrations.

### 5.1 Core entities

| Entity | Key fields | Notes |
| --- | --- | --- |
| `User` | id, auth0Sub, name, phone, language, incomePattern, timezone, orgId? | auth0Sub unique; orgId nullable |
| `Account` | id, userId, name, type (bank, wallet, cash, ajo, other), openingBalance? | A money channel, not a bank link |
| `Category` | id, userId?, name, parentId?, isDefault, icon | Default Nigerian set seeded; users add their own |
| `Entry` | id (client UUID), userId, type (expense, income), amountKobo, currency, categoryId, accountId, occurredAt, note, counterparty, source (manual, whatsapp, voice, alert, receipt, import), confidence, rawRef?, dedupeHash, deletedAt? | Amounts stored as integer kobo; soft delete |
| `CaptureJob` | id, userId, channel, status, rawRef, result JSON, error, costMicroUsd | One per inbound item; tracks AI cost |
| `Budget` | id, userId, categoryId?, period (week, month), amountKobo, startsOn | Null category = overall budget |
| `NotificationPref` | userId, type, channels, quietHours, enabled | Per-type opt-in/out |
| `NotificationLog` | id, userId, type, channel, sentAt, idempotencyKey | Prevents duplicate sends |
| `WhatsAppLink` | userId, waNumber, verifiedAt | One number per user |
| `Consent` | id, userId, purpose, granted, at, revokedAt? | NDPA audit trail |
| `Group` / `GroupMember` / `Contribution` | Phase 2 ajo records | Record-keeping only |
| `Org` / `OrgMember` | Phase 2 B2B2C | Admins read aggregates only |

### 5.2 API surface (REST, versioned under `/v1`)

| Area | Endpoints |
| --- | --- |
| Me | `GET/PATCH /me`, `DELETE /me` (account deletion), `GET /me/export` |
| Entries | `GET /entries` (filters, cursor pagination), `POST /entries`, `PATCH /entries/:id`, `DELETE /entries/:id`, `POST /entries/sync` (batch upsert from offline outbox) |
| Capture | `POST /capture/text`, `POST /capture/voice` (pre-signed S3 upload, then enqueue), `POST /capture/alert`, `POST /capture/receipt`, `GET /capture/:jobId` |
| Accounts / categories | CRUD under `/accounts`, `/categories` |
| Budgets | CRUD under `/budgets`, `GET /budgets/safe-to-spend` |
| Insights | `GET /insights/summary?period=`, `GET /insights/weekly`, `POST /assistant/messages` |
| Notifications | `GET/PATCH /notifications/preferences`, `POST /push/subscribe` |
| WhatsApp | `GET/POST /webhooks/whatsapp` (verify + receive, signature-checked), `POST /whatsapp/link` |
| Groups, orgs, billing | Phase 2, same conventions |

**API rules:** all inputs validated with zod/DTO schemas owned by the API repo; idempotency key header on all POSTs that create entries; consistent error shape `{ code, message, details }`; OpenAPI spec generated from NestJS.

## 6. Non-functional, privacy and compliance requirements

PennyPlan handles financial behaviour data, so privacy and low-end-device performance are launch requirements, not polish.

### 6.1 Performance and reliability

| Requirement | Target |
| --- | --- |
| First load on 3G, low-end Android | Interactive in under 5 s; JS under 200 KB gzipped for first route |
| API p95 latency (non-AI endpoints) | Under 300 ms |
| WhatsApp message to saved entry | Median under 5 s |
| Availability | 99.5% monthly |
| Offline | All logging and viewing of recent entries works offline |
| Scale target for architecture | 250k monthly active users without redesign |

### 6.2 Security

- Auth0 JWT on every route except health and signed webhooks; role and ownership checks in guards, never in controllers.
- PostgreSQL row-level security or a mandatory Prisma extension scoping every query by `userId` (and `orgId` for org reads).
- Encryption at rest (RDS, S3); field-level encryption for notes and counterparties.
- WhatsApp and payment webhooks verified by signature; secrets only in a secrets manager, never in the repo (lesson from the Transpay incident: rotate, scope and audit all credentials).
- Rate limiting per user and per IP; audit log for admin and org-admin actions.

### 6.3 Privacy and AI

- Strip names, phone numbers and account numbers before sending text to any external AI provider.
- The assistant reads data through defined query tools, not by receiving the full ledger.
- Raw voice notes and receipt images expire after 30 days unless the user keeps them.
- Per-user daily quotas on AI-heavy features; cost per capture job recorded.

### 6.4 Compliance

- **Non-custodial:** PennyPlan never holds, moves or collects user money, so no CBN payments licence is required. Any feature that would change this must be blocked at PRD review.
- **NDPA 2023 / GAID 2025:** privacy notice, consent records per purpose, data subject rights (access, export, deletion), breach procedure, DPIA before launch, NDPC registration at the correct tier, DPO once of major importance.
- **Cross-border transfers:** document AWS region and AI providers as sub-processors.
- **App stores (Phase 2):** privacy policy, data-safety labels, Google Play SMS permission declaration before any SMS feature.

## 7. Success metrics, risks and open questions

Phase 1 succeeds if users keep logging without being forced to type: D30 retention of 15% or more and at least 60% of entries captured by voice, WhatsApp or alert.

### 7.1 Metrics

| Metric | Definition | Phase 1 target |
| --- | --- | --- |
| Activation | Signups with 3+ entries in first 48 h | 40% |
| D1 / D7 / D30 retention | Users who log again on that day | 30% / 20% / 15% |
| Logging frequency | Median entries per active user per week | 10+ |
| Low-effort capture share | Entries not from the full manual form | 60% by month 6 |
| Parse accuracy | Entries saved without user edits | 85%+ |
| WAU / MAU | Stickiness | 40%+ |
| AI + messaging cost per MAU | Total provider cost / MAU | Tracked monthly; target set after pilot |

All metrics come from a defined event taxonomy (e.g. `entry_created` with `source`, `capture_confirmed`, `capture_edited`, `reminder_sent`, `reminder_opened`).

### 7.2 Risks

| Risk | Mitigation |
| --- | --- |
| Kuda, PiggyVest and other banks ship good budgeting tools | Compete on cross-account capture, cash/ajo and local language, which single-bank apps cannot do |
| WhatsApp message costs grow with users | Opt-in reminders, user-initiated conversations (cheaper), in-app/push as default |
| Voice accuracy weak for Pidgin and local languages | Confirm card always; start with English/Pidgin; collect corrected examples |
| Users stop logging after week 1 | Behaviour-based nudges, streaks, weekly digest with one useful tip |
| Data breach | Section 6.2 controls; credential governance policy; breach plan |
| Scope creep into holding money | Non-custodial rule in Section 1.3 and Section 6.4 |

### 7.3 Open questions

- [ ] Which tables and fields in the existing database are kept, migrated or retired?
- [ ] Which speech-to-text and LLM providers for launch (hosted vs self-hosted N-ATLaS models)?
- [ ] Which WhatsApp Business number and Meta Business account will be used?
- [ ] Does the 2025 survey spreadsheet change the default categories or personas?
- [ ] Which 1–2 pilot organisations for Phase 2?

## 8. CLAUDE.md conventions and implementation-plan instructions

Every important module carries its own `CLAUDE.md` holding the rules Claude must follow when working inside it; the folder structure itself is decided by the implementation plan, not this PRD.

### 8.1 How CLAUDE.md files work in this repo

- **Repo-root `CLAUDE.md` (one in each repo):** product summary (Section 1), the non-custodial rule, what this repo owns and what lives in the other repo, tech stack, coding standards, commands (dev, test, lint, migrate), the API contract rules from Section 4.2, and a list of every nested `CLAUDE.md` in the repo.
- **One repo at a time:** Claude working in one repo never edits the other. If a change needs both, the API change ships first and the web change is written up as a follow-up task in the web repo.
- **Module-level:** one per important module. Claude reads the nearest `CLAUDE.md` before editing any file in that folder, and the module file overrides the repo-root file where they conflict.
- **Strict modules** are marked `STRICT` at the top. In a strict module Claude must not change public interfaces, security behaviour or data handling without stating the change and the reason in the plan or PR description.

### 8.2 Required CLAUDE.md files

| Repo | Location | Strict | Must contain |
| --- | --- | --- | --- |
| `pennyplan-api` | Root | No | As 8.1, plus how the OpenAPI spec is generated and published |
| `pennyplan-api` | `src/modules/auth` | **Yes** | Auth0 JWT/JWKS validation rules, roles, guard usage, never trust client-sent user IDs, no secrets in code |
| `pennyplan-api` | `src/modules/ledger` | **Yes** | Amounts in integer kobo, client UUIDs, dedupe rules, soft delete, every query scoped by userId |
| `pennyplan-api` | `src/modules/capture` | No | Pipeline order (rules first, AI fallback), confirm-card contract, test-set requirements |
| `pennyplan-api` | `src/modules/ai` | **Yes** | Provider interface, PII stripping before every call, quotas, cost logging, prompt files location |
| `pennyplan-api` | `src/modules/notifications` | No | Queue-only scheduling, idempotency keys, quiet hours, opt-out checks |
| `pennyplan-api` | `src/modules/whatsapp` | **Yes** | Webhook signature verification, opt-in rules, template vs free-form messages, cost awareness |
| `pennyplan-api` | `src/modules/orgs` | **Yes** | Aggregates only, minimum cohort of 10, no individual diary access |
| `pennyplan-api` | `src/modules/billing` | **Yes** | Subscription only; never store card data; never touch user funds |
| `pennyplan-api` | `prisma` | **Yes** | Existing live database: additive migrations, no destructive changes without a written migration plan |
| `pennyplan-web` | Root | No | As 8.1, plus PWA/offline rules, bundle budget, TanStack Query vs Redux boundaries, accessibility and low-end device rules |
| `pennyplan-web` | `src/features/offline-sync` | **Yes** | Outbox format, conflict rules, never drop unsynced entries |
| `pennyplan-web` | `src/lib/api` | **Yes** | Generated client only: never hand-edit; regenerate from the API's OpenAPI spec |

### 8.3 Template for each CLAUDE.md

```markdown
# <Module name> — CLAUDE.md
STRICT: yes | no

## Purpose
One paragraph: what this module owns and what it must never do.

## Rules (must)
- ...

## Never
- ...

## Interfaces
Public services, endpoints, events, and who calls them.

## Data
Tables touched, invariants, retention.

## Testing
Required tests and how to run them.

## Related
Links to other CLAUDE.md files and PRD sections.
```

### 8.4 Instructions for generating the implementation plan

When this PRD is given to Claude in the IDE, the implementation plan should:

1. Inspect the existing project and database schema first, and list what moves to `pennyplan-api`, what moves to `pennyplan-web`, and what is retired.
2. Plan the split of the current single project into the two repos, keeping git history where practical, and propose the folder structure inside each, consistent with Sections 4 and 8.2.
3. Create each repo's root and module `CLAUDE.md` files before writing feature code.
4. Break Phase 1 (F1–F10, F15) into milestones of 1–2 weeks, each ending in something testable, in this order: foundations (both repos, CI, auth, OpenAPI client generation) → ledger and offline sync → quick entry and parser → notifications on queues → WhatsApp → voice → insights and assistant → alerts parsing → habit features → export/deletion and compliance.
5. For each milestone, list tasks per repo (API first, then web), Prisma migrations, tests, and acceptance criteria copied from Section 3.
6. Flag any step that conflicts with the non-custodial rule, the existing database, the API contract, or a STRICT module.
