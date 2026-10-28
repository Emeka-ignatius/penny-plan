# PennyPlan v2 — Implementation Plan

Derived from `PennyPlan — Product Requirements Document (v2 Relaunch) Updated.md` (Oct 15, 2026),
following the instructions in its Section 8.4.

**Status:** draft for review · **Owner:** @Ignatius Emeka · **Covers:** Phase 1 (F1–F10, F15)

---

## 1. Decisions locked before planning

| Question | Decision | Source |
| --- | --- | --- |
| Repo topology | **Two separate Git repos**: `pennyplan-web`, `pennyplan-api`. Neither imports the other; they talk over `/v1` HTTP only. | PRD §4.2 |
| Shared code | **None.** The API owns all request/response schemas and publishes OpenAPI. Web generates its typed client. | PRD §4.2 |
| Parser | **Duplicated on purpose.** API is authoritative; web keeps a light copy for instant offline previews, tested against the *same phrase set*. | PRD §4.2 |
| Documentation | **Third standalone repo**, `pennyplan-docs`, built with **Nextra**. Developer + non-technical + policy sections. | User decision |
| Legacy data | **Plan for both.** Clean-cut schema is the default; Milestone 2b is an optional, self-contained legacy migration to activate after checking production row counts. | User decision |
| Amounts | Integer **kobo** everywhere. Never float. | PRD §5.1 |
| Non-custodial | Hard rule. Any task that would hold, move or collect money is blocked at review. | PRD §1.3, §6.4 |

### 1.1 Why the migration constraint is satisfiable

PRD §8.2 marks `prisma` as **STRICT**: *"additive migrations, no destructive changes without a written
migration plan."* This initially looks to conflict with the move from `Float` amounts to integer kobo.

It does not, because PRD §5.1 defines `Entry` as a **new table**, not a rewrite of `Expense`. So:

- Phase 1 **adds** `entries`, `accounts`, `categories` and the rest. Nothing existing is altered.
- `Expense` / `Budget` stay in place, untouched and read-only, as legacy tables.
- Milestone 2b (optional) backfills legacy rows into `entries`, verifies, and only then retires the old tables under a written plan.

Every Phase 1 migration is therefore purely additive. This is the single most important structural
decision in this plan, and it is what keeps the STRICT rule intact.

---

## 2. Current-state inventory

Inspected: 14 pages, 12 API routes, 30 action modules, 98 components, 12 Prisma models, 8 cron scripts.

### 2.1 Where each piece goes

| Current | Destination | Notes |
| --- | --- | --- |
| `app/(auth)/*`, `app/(root)/*` (14 pages) | **web** | Rebuild routing around Auth0; keep screen inventory as the UX baseline |
| `components/**` (98 files) | **web** | Reusable; audit against the 200 KB first-route budget (PRD §6.1) |
| `hooks/`, `components.json`, `tailwind.config.ts` | **web** | As-is |
| `public/` icons, images, manifest | **web** | `site.webmanifest` has **empty `name`/`short_name`** — not installable today; fix in M3 |
| `app/api/**` (12 routes) | **api** | Become NestJS controllers under `/v1` |
| `actions/**` (30 modules, 17 with `'use server'`) | **api** | Become NestJS services. Server actions disappear; web calls the generated client |
| `data/*` (user, token, password-reset queries) | **api** | Fold into `users` / `auth` modules |
| `lib/db.ts`, `lib/mail.ts`, `lib/token.ts` | **api** | `db.ts` already carries the Prisma 7 + Neon adapter pattern |
| `prisma/schema.prisma`, `prisma/migrations/` | **api** | Moves wholesale; the API owns the database |
| `scripts/*.ts` (8 cron scripts) | **api** | Become BullMQ workers; the GitHub Actions cron workflow is retired |
| `schemas/` (zod) | **api** (authoritative) | Web receives types via the generated client |

### 2.2 Retired

| Retired | Replaced by | Why |
| --- | --- | --- |
| NextAuth v5 (`auth.ts`, `auth.config.ts`, `next-auth.d.ts`, middleware wiring) | Auth0 + NestJS JWT guard | PRD §4.1 fixes Auth0 |
| `Account` model (NextAuth OAuth links) | Auth0 owns identities | **Name collision** — see §8 conflict C1 |
| `VerificationToken`, `PasswordResetToken` | Auth0 flows | Auth0 handles verification and reset |
| `public/sw.js` | Workbox-generated service worker | Current one is cache-first on *every* request, so it serves stale HTML and can break auth redirects. Rebuild, do not port |
| `node-cron` dep + `.github/workflows/schedule.yml` | BullMQ on Redis | PRD §4.1: one scheduler that only enqueues |
| `tesseract.js` (client-side OCR) | Phase 2 queue worker + vision model | PRD F11; drops a heavy dep from the web bundle |
| `app/prisma/seed.js` | `prisma/seed.ts` in api | Current file is 100% commented out |
| `Expense.category` (String) | `Category` entity | PRD §5.1 wants parent/child + defaults |
| `Budget.remainingLimit` (denormalised Float) | Computed from entries | Avoids drift |
| `goals` routes (`/goals`, `/goals/[id]`) | **Decide in M5** | There is no `Goal` model — goals are rendered from `Budget`. PRD has no "goals" concept. See conflict C5 |

### 2.3 Carried forward as-is

`PushSubscription`, `Subscriber`, `Feedback`, `Activity`, `Tag`, `AdminAction` — all map cleanly onto
PRD concepts and need only additive changes.

Also carried forward: the **pnpm 10.34.6 + Prisma 7.10.0 + Neon adapter** baseline completed
immediately before this plan. Commit that work before the split so both repos start from a green tree.

---

## 3. Repo split mechanics

### 3.1 Keeping git history

PRD §8.4 asks to keep history where practical. Concretely:

1. **`pennyplan-web` = the existing repo, renamed.** All 98 components and 14 pages keep full history, which is where the useful history actually lives. Remove server-side code in a single commit.
2. **`pennyplan-api` = new repo seeded from a filtered clone.** Use `git filter-repo` to extract `actions/`, `data/`, `lib/`, `prisma/`, `scripts/`, `app/api/` with history, then restructure into NestJS layout. This preserves the lineage of the business logic and the Prisma migration history, which matters most for the live database.
3. **`pennyplan-docs` = fresh repo.** No history to carry.

```bash
# api repo seed (run on a throwaway clone, never the working copy)
git clone --no-local penny-plan pennyplan-api && cd pennyplan-api
git filter-repo \
  --path actions/ --path data/ --path lib/ \
  --path prisma/ --path scripts/ --path app/api/
```

### 3.2 `pennyplan-api` structure

```
pennyplan-api/
  CLAUDE.md                        # repo root, per PRD §8.1
  docker-compose.yml               # postgres + redis for local dev
  Dockerfile
  prisma/
    CLAUDE.md                      # STRICT
    schema.prisma
    migrations/
    seed.ts
  src/
    main.ts
    app.module.ts
    config/                        # zod-validated env loading
    common/
      prisma/                      # PrismaService + userId-scoping extension
      guards/  decorators/  filters/
      errors/                      # { code, message, details } shape
      idempotency/                 # Idempotency-Key handling
    modules/
      health/
      auth/            CLAUDE.md   # STRICT
      users/
      ledger/          CLAUDE.md   # STRICT
      capture/         CLAUDE.md
      budgets/
      insights/
      notifications/   CLAUDE.md
      whatsapp/        CLAUDE.md   # STRICT
      ai/              CLAUDE.md   # STRICT
      groups/                      # Phase 2
      orgs/            CLAUDE.md   # STRICT, Phase 2
      billing/         CLAUDE.md   # STRICT, Phase 2
    queues/
      scheduler/                   # enqueues only, never does work
      workers/                     # capture, notifications, digest, ocr
    openapi/                       # spec generation + publish step
  test/
    fixtures/                      # see §7
      phrases.v1.json
      alerts.v1.json
      voice.v1.json
```

### 3.3 `pennyplan-web` structure

```
pennyplan-web/
  CLAUDE.md
  src/
    app/
      (auth)/  (app)/              # route groups
    features/
      capture/  ledger/  budgets/  insights/  habits/
      offline-sync/    CLAUDE.md   # STRICT
    lib/
      api/             CLAUDE.md   # STRICT - generated client only, never hand-edited
      parser/                      # light offline-preview copy, same fixtures
      offline/                     # IndexedDB (Dexie) + outbox
      auth/                        # Auth0 SDK wiring
    components/ui/
    hooks/
  public/                          # sw.js is generated, not hand-written
  test/fixtures/phrases.v1.json    # byte-identical to the API's copy
```

### 3.4 `pennyplan-docs` structure (Nextra)

```
pennyplan-docs/
  CLAUDE.md
  src/pages/
    index.mdx
    developers/      # architecture, API reference, runbooks, ADRs, onboarding
    guides/          # non-technical: what PennyPlan is, how to use it
    policies/        # privacy notice, NDPA, DPIA, data retention
```

Docs are written **in the milestone that creates the thing**, not retrofitted. Every milestone below
has a docs deliverable for exactly this reason.

---

## 4. CLAUDE.md inventory

Per PRD §8.4 step 3, these are written **before** feature code in each repo, using the §8.3 template.

| Repo | Location | Strict |
| --- | --- | --- |
| api | root | No |
| api | `prisma/` | **Yes** |
| api | `src/modules/auth` | **Yes** |
| api | `src/modules/ledger` | **Yes** |
| api | `src/modules/capture` | No |
| api | `src/modules/ai` | **Yes** |
| api | `src/modules/notifications` | No |
| api | `src/modules/whatsapp` | **Yes** |
| api | `src/modules/orgs` | **Yes** (Phase 2) |
| api | `src/modules/billing` | **Yes** (Phase 2) |
| web | root | No |
| web | `src/features/offline-sync` | **Yes** |
| web | `src/lib/api` | **Yes** |
| docs | root | No |

---

## 5. Data model mapping

| PRD entity | Existing | Action |
| --- | --- | --- |
| `User` | `User` | Additive: `auth0Sub` (unique), `language`, `incomePattern`, `timezone`, `orgId?`. Retire `password`, `verificationToken`, `isVerified` after Auth0 cutover |
| `Account` (money channel) | **collides** with NextAuth `Account` | Rename legacy to `OAuthAccount` in M1, drop after cutover, then create `Account` in M2. Conflict C1 |
| `Category` | `Expense.category` String | New table; seed the Nigerian default set from PRD §2 |
| `Entry` | `Expense` (Float, no source/confidence) | **New table.** Client UUID PK, `amountKobo Int`, `type`, `source`, `confidence`, `dedupeHash`, `deletedAt` |
| `CaptureJob` | — | New |
| `Budget` | `Budget` (Float, start/end dates) | New shape: `amountKobo`, `period` (week/month), `startsOn`, nullable `categoryId`. Legacy table retained |
| `NotificationPref` / `NotificationLog` | partial via `PushSubscription` | New; `NotificationLog.idempotencyKey` is what makes F9 idempotent |
| `WhatsAppLink` | — | New |
| `Consent` | — | New; NDPA audit trail (PRD §6.4) |
| `Group`/`GroupMember`/`Contribution` | — | Phase 2 |
| `Org`/`OrgMember` | — | Phase 2 |

---

## 6. Milestones

Order follows PRD §8.4 step 4, with one justified deviation (see M5). Each milestone ends in something
testable. Tasks are listed **API first, then web**, per PRD §8.4 step 5.

### M0 · Foundations and repo split — 2 weeks

| | |
| --- | --- |
| **Pre-work** | Commit the pnpm + Prisma 7 baseline so both repos fork from a green tree |
| **API** | `git filter-repo` seed; NestJS scaffold; zod env config; `PrismaService` + userId-scoping extension; `{ code, message, details }` error filter; `/health`; docker-compose (Postgres + Redis); Dockerfile; OpenAPI generation + publish; CI (lint, typecheck, test, build) |
| **Web** | Rename repo; strip server-side code; `NEXT_PUBLIC_API_URL`; OpenAPI client generation wired into CI; CI parity |
| **Docs** | `pennyplan-docs` Nextra scaffold; architecture overview; local-dev guide for both repos |
| **CLAUDE.md** | All 14 files from §4, written before any feature code |
| **Migrations** | None |
| **Tests** | CI green on all three repos; `/health` integration test; client generation verified reproducible |
| **Acceptance** | A new contributor can clone all three repos, run `docker-compose up`, start API + web, and see the web app call `/health` through the generated client |

### M0 status: complete (Oct 15, 2026)

**Built and verified**

| Repo | Result |
| --- | --- |
| `penny-plan-backend` (API) | NestJS 11 scaffold; typecheck, lint, 16 tests and build pass; compiled server booted and exercised; OpenAPI spec generated; 10 CLAUDE.md files; 4 agents |
| `penny-plan` (web) | Typed client generated from the API spec and called end to end against the running API; 3 CLAUDE.md files; 2 agents; CI |
| `penny-plan-docs` | Nextra site builds (15 pages) with search index; guides, developers, ADRs, policies; 1 agent; CI |

**Deviations from this plan, and why**

| Planned | Done | Reason |
| --- | --- | --- |
| Web: strip server-side code in one commit | **Done on branch `feat/upgrade-v2`** (Oct 15). I first deferred it to protect production; the owner overruled: this is a rebuild to the PRD, done on a branch and tested before anything reaches `main`. Server code, auth-dependent shell and feature screens moved to `legacy/` (reference only, history kept via `git mv`); tag `v1-final` marks the last production commit | Production is unaffected until the branch is merged |
| Web: `src/lib/api`, `src/features/*` | `lib/api`, `lib/offline-sync`, `lib/queries`, and route-colocated `app/app/**/_components` (no `src/` move, no `features/` folder) | Follows Next.js App Router conventions (Oct 17); moving 98 components into `src/` is churn with no benefit |
| Repo names `pennyplan-*` | Folder names `penny-plan`, `penny-plan-backend`, `penny-plan-docs` | Matches the existing workspace. Rename on GitHub when the remotes are created |
| NestJS (version unspecified) | **NestJS 11** | v12 is ESM-only and does not load under a CommonJS + Jest setup; also pinned the Prisma CLI to 7.10 because the `latest` tag is an 8.0 release candidate |
| Neon WebSocket adapter | **`pg` adapter** (ADR 0002) | Long-lived server and workers; works with the local docker Postgres. Closes the open question in section 10 |
| `parser` agent across both repos | One per repo | PRD §8.1 |
| Web CI: lint, typecheck, test, build | lint and typecheck only | A full build needs production secrets; Vercel already builds it |
| Dockerfile / docker-compose verified | **Written, not run** | Docker is not installed on this machine |

**Still open from M0**

- Remotes: none of the three repos has a GitHub remote yet, so none of the CI workflows has run.
- Web CI cannot yet check that `lib/api/schema.d.ts` matches the API's published spec (the API repo is not reachable from the web repo's CI). Add once both are on GitHub.
- `openapi/openapi.json` is committed in the API repo as well as uploaded by CI; decide which is the source of truth.

### M1 · Auth and onboarding (F1) — 1.5 weeks

| | |
| --- | --- |
| **API** | Auth0 JWT guard (RS256 via JWKS); user provisioning keyed on `auth0Sub`; roles `user`/`org_admin`/`admin`; `GET/PATCH /v1/me`; ownership checks in guards, never controllers (PRD §6.2) |
| **Web** | Auth0 SDK; phone-OTP + Google sign-in; onboarding flow of **max 4 screens** (name, language, income pattern, money channels); middleware rewritten off NextAuth |
| **Docs** | Auth architecture; role model; how to add a protected route |
| **Migrations** | Additive: `User.auth0Sub` (unique), `language`, `incomePattern`, `timezone`, `orgId?`. Rename `Account` → `OAuthAccount` |
| **Tests** | Guard rejects unsigned/expired/wrong-audience tokens; provisioning is idempotent; role matrix; onboarding e2e |
| **Acceptance** | *New user logs first expense within 60 s of signup; onboarding ≤ 4 screens* (F1) |
| **Flags** | STRICT `auth`. Existing users have bcrypt passwords + OAuth links — if preserving them, M2b must run before legacy auth is dropped |

### M1 status (Oct 15, 2026)

API side built: Auth0 token validation, user provisioning, `GET/PATCH /v1/me`, Swagger with Auth0 sign-in. 51 tests. The additive migration `20261015160000_m1_auth0_user_fields` was applied to the **test** database (which matched the pre-M1 schema exactly and had all 14 prior migrations recorded) and then verified with 18 checks against the real database: idempotent and concurrent provisioning, linking by verified email only, phone-only users, enums, and cross-user isolation of the scoped client. Test data was removed afterwards.

**Verified end to end (Oct 16, 2026):** dev tenant `pennyplan-dev` with the `PennyPlan API` and a Swagger sign-in app. The owner signed in with Google from Swagger and `GET /v1/me` returned their profile. The API **linked the existing v1 test account** (same id, no duplicate user, expense still attached) by its verified email, which is the path the 21 live users will take. Bugs found and fixed on the way: Swagger sent the wrong OAuth return address, and a security header (`Cross-Origin-Opener-Policy`) blocked the sign-in popup; both now covered by tests.

**Still to do for M1:** web sign-in (Auth0 on the web app; design decision pending: browser PKCE vs server-side session). Google sign-in currently uses Auth0's shared development keys, which are not for production: create real Google OAuth credentials before launch.

**Dev-tool note:** the Auth0 MCP server was granted narrow dev-tenant scopes; run `npx @auth0/auth0-mcp-server logout` when finished with it.

**Live database finding (affects M2b):** the live database records only **2** applied migrations while the repo has 14, so its migration history does not match. Before any migration runs there, compare it with the schema (`prisma migrate diff`, read-only), then baseline it with `prisma migrate resolve`. Rehearse on the test database first. Live counts (Oct 15): 21 users, 8 OAuth links, 135 expenses, 39 budgets, 154 activities, 6 push subscriptions.

### M2 · Ledger: entries, accounts, categories (F7a) — 2 weeks

| | |
| --- | --- |
| **API** | `ledger` module: `Entry`, `Account`, `Category`; `GET /v1/entries` (filters + cursor pagination), `POST`, `PATCH`, `DELETE`; `/v1/accounts`, `/v1/categories` CRUD; integer kobo enforced at the schema boundary; `dedupeHash`; soft delete via `deletedAt`; `Idempotency-Key` on creates; every query scoped by `userId` |
| **Web** | Entry list + detail + edit, rebuilt on the generated client; account and category management |
| **Docs** | Data model reference; the kobo rule and why; dedupe rules |
| **Migrations** | **Additive only:** create `entries`, `accounts`, `categories`. Seed Nigerian default categories. Legacy `Expense`/`Budget` untouched |
| **Tests** | Kobo round-trip (no float anywhere); dedupe by client UUID + hash; soft delete hidden from lists; **cross-user access denied** (the key security test); pagination stability |
| **Acceptance** | Entries created with client UUIDs are de-duplicated server-side; last write wins on edits (F3) |
| **Flags** | STRICT `ledger` + `prisma`. Depends on M1 freeing the `Account` name |

### M2b · Legacy data migration — REQUIRED (21 live users), 1–2 weeks

> **Activated.** Owner confirmed (Oct 15): the live database has up to **21 users**; the test database holds only a test account. Treat the live data as real. The test database can be used to rehearse this migration.

| | |
| --- | --- |
| **API** | Backfill script `Expense` → `entries` (Float → kobo with explicit rounding policy, recorded per row); `Budget` → new budgets; reconciliation report that must balance to the kobo before cutover; Auth0 bulk import of bcrypt passwords + OAuth identity links |
| **Docs** | Written migration plan (required by STRICT `prisma`), rollback procedure, reconciliation output |
| **Migrations** | Additive during backfill. Dropping `Expense`/`Budget`/`OAuthAccount` happens only after sign-off |
| **Tests** | Row-count and sum-of-amounts parity; idempotent re-run; rollback rehearsed on a restored snapshot |
| **Acceptance** | Reconciliation balances exactly; every legacy user can sign in via Auth0 with their existing credentials |
| **Flags** | The only destructive step in Phase 1. Needs the written plan STRICT `prisma` demands |

### M3 · Offline-first PWA and sync (F3) — 2 weeks

| | |
| --- | --- |
| **API** | `POST /v1/entries/sync` batch upsert; server-side dedupe by client UUID + hash; last-write-wins conflict policy |
| **Web** | Workbox service worker (replacing `sw.js`); IndexedDB via Dexie; outbox with retry/backoff; **fix the empty `name`/`short_name` in the manifest**; install prompt; bundle budget enforced in CI |
| **Docs** | Offline architecture; outbox format; conflict rules |
| **Migrations** | None |
| **Tests** | 20 entries in airplane mode → reconnect → all 20 present once; outbox survives reload and force-quit; **unsynced entries are never dropped**; bundle-size assertion |
| **Acceptance** | *Log 20 entries offline, reconnect, see all 20 on another device with no duplicates* (F3) · *First route under 200 KB gzipped, interactive under 5 s on 3G* (§6.1) |
| **Flags** | STRICT `offline-sync` |

### M4 · Quick entry and the parser (F2) — 2 weeks

| | |
| --- | --- |
| **API** | `capture` module; deterministic parser (amounts `5k`, `2.5k`, `₦1,500`, "two thousand"; relative dates; category inference; last-used account default); `POST /v1/capture/text`; `GET /v1/capture/:jobId`; confirm-card contract; corrections saved as labelled examples |
| **Web** | Single smart text field; confirm card with Edit/Undo; light parser copy for instant offline preview, run against the same fixtures |
| **Docs** | Parser grammar; how to add a phrase to the test set; parity rules |
| **Migrations** | Additive: `capture_jobs` |
| **Tests** | **`phrases.v1.json` (200 real Nigerian phrases) must pass in BOTH repos**; parity test asserting identical results for the shared set |
| **Acceptance** | *90% of 200 real phrases parse to correct amount and category without editing* (F2) |
| **Flags** | Highest drift risk in the whole plan — see §7 |

### M5 · Budgets and safe-to-spend (F7b) — 1 week

> **Deliberate reordering.** PRD §8.4 lists notifications before budgets, but F9's overspending alert
> is defined per budget, so budgets must exist first. Flagged here rather than silently resequenced.

| | |
| --- | --- |
| **API** | `budgets` module; per-category per-week/month; nullable category = overall; `GET /v1/budgets/safe-to-spend` computed from expected income and remaining budget — never from a denormalised column |
| **Web** | Budget setup that works **without** asking for a monthly salary; safe-to-spend on home |
| **Docs** | Safe-to-spend formula, worked examples for irregular income |
| **Migrations** | Additive: `budgets` (new shape) |
| **Tests** | Weekly budget with no monthly salary; safe-to-spend across month boundaries, zero-income weeks and mid-period edits |
| **Acceptance** | *A user with irregular income can set a weekly budget without entering a monthly salary* (F7) |
| **Decision** | Resolve the `goals` routes here: map onto budgets or retire (conflict C5) |

### M6 · Notifications on queues (F9) — 1.5 weeks

| | |
| --- | --- |
| **API** | BullMQ on Redis; workers deployed as **Vercel Daemons** (beta: production only, so test workers locally with Docker; handle `SIGTERM`; all jobs idempotent); one scheduler that **only enqueues**; port all 8 cron scripts to workers; `NotificationPref` + `NotificationLog` with idempotency keys; quiet hours; per-type opt-out; behaviour-based timing (user's usual logging time, skip if already logged); web push + email channels; **delete the GitHub Actions cron workflow** |
| **Web** | Notification preferences UI; `POST /v1/push/subscribe` |
| **Docs** | Queue topology; adding a job type; idempotency and retry runbook |
| **Migrations** | Additive: `notification_prefs`, `notification_logs` |
| **Tests** | **Same reminder never sent twice in a day**; jobs idempotent under forced retry; quiet hours and opt-out respected; scheduler enqueues but never executes |
| **Acceptance** | *No user receives the same reminder twice in a day; jobs idempotent and retried on failure* (F9) |

### M7 · WhatsApp logging (F4) — 2 weeks

| | |
| --- | --- |
| **API** | `whatsapp` module; `GET/POST /v1/webhooks/whatsapp` with **signature verification**; number linking + verification; inbound free text → capture pipeline → confirm card with Edit/Undo; commands `today`, `this week`, `balance`, `undo`, `help`; template vs free-form cost accounting; opt-in only for reminders |
| **Web** | Link/unlink WhatsApp number; opt-in toggle with cost-honest copy |
| **Docs** | Webhook setup; template registry; cost model per message type |
| **Migrations** | Additive: `whatsapp_links` |
| **Tests** | Invalid signature rejected; replayed webhook does not double-create; undo window honoured; command coverage |
| **Acceptance** | *Median message-to-saved-entry under 5 s; undo works within 10 minutes* (F4) |
| **Flags** | STRICT `whatsapp`. Blocked on open question: which Business number / Meta account (§10) |

### M7 status (Oct 28, 2026)

Built and **live** on the real business number (Meta business verified Oct 2026): signed webhook, linking by one-time code, logging by text, commands and plain-words questions, receipt photos, PDFs and voice notes (same capture paths and AI limits as the app), UNDO, STOP, a Home card, a tour step and a landing-page link. Reminders over WhatsApp are built (opt-in per reminder; free plain message inside the 24-hour window, three approved UTILITY templates outside it) but **waiting on Meta**: the templates are not yet submitted and the Meta account has no payment method (Meta's payment page was erroring on Oct 28). Until then the reminders reach only people who messaged PennyPlan in the last 24 hours. Legal pages were updated to say PennyPlan messages first only with reminders the person chose.

### M8 · Voice logging (F5) — 1.5 weeks

| | |
| --- | --- |
| **API** | `ai` module: provider interface, **PII stripping before every external call**, per-user daily quotas, `costMicroUsd` per job; pre-signed S3 upload; `POST /v1/capture/voice`; STT worker → number-word normalisation → M4 parser; low-confidence path asks the user to choose; S3 lifecycle expiring raw audio at 30 days |
| **Web** | Voice recorder in the PWA; always-on confirm card |
| **Docs** | AI provider interface; PII-stripping rules; quota and cost model |
| **Migrations** | Additive: capture-job columns for cost and provider |
| **Tests** | **No PII reaches a provider** (assert on outbound payloads); quota enforced; `voice.v1.json` (100 notes) accuracy gate; cost recorded per job |
| **Acceptance** | *85% amount accuracy on 100 Nigerian-English/Pidgin voice notes* (F5) |
| **Flags** | STRICT `ai`. Blocked on open question: which STT/LLM provider (§10) |

### M9 · Insights and AI assistant (F8) — 2 weeks

| | |
| --- | --- |
| **API** | `insights` module; `GET /v1/insights/summary`, `/weekly`; `POST /v1/assistant/messages` using **tool-calling over structured queries — never raw ledger dumps to the model**; weekly digest worker; tone rules enforced in prompt files under version control |
| **Web** | Home: today's spend, safe-to-spend, this week vs last, top 3 categories; weekly digest view; chat UI |
| **Docs** | Assistant tool catalogue; prompt-change review process; tone rules |
| **Migrations** | None |
| **Tests** | **50 numeric questions must match the database exactly**; no-raw-data-to-model assertion; digest idempotency |
| **Acceptance** | *Assistant answers to numeric questions match the database exactly across 50 questions* (F8) |
| **Flags** | STRICT `ai`. No financial-product recommendations (PRD §8 tone rules) |

### M10 · Forwarded bank-alert parsing (F6) — 1.5 weeks

| | |
| --- | --- |
| **API** | Deterministic parsers for the top 8 (Access, GTBank, First Bank, Zenith, UBA, Kuda, OPay, Moniepoint); LLM fallback for unknown formats; extract amount, direction, date, counterparty, **bank charges**; merge with a matching manual entry; `POST /v1/capture/alert` |
| **Web** | Paste/share-target intake |
| **Docs** | Per-bank format catalogue; how to add a bank |
| **Migrations** | None |
| **Tests** | `alerts.v1.json` (300 real alerts) gate; merge does not double-count; charges captured separately |
| **Acceptance** | *95% correct amount and direction on 300 real alerts* (F6) |

### M11 · Habit and gamification (F10) — 1 week

| | |
| --- | --- |
| **API** | Streaks, "logged 5 of 7 days" badge, 7-day starter challenge; event taxonomy from §7.1 (`entry_created` with `source`, `capture_confirmed`, `capture_edited`, `reminder_sent`, `reminder_opened`) |
| **Web** | Streak UI; shareable weekly recap image **with amounts hidden by default** |
| **Docs** | Event taxonomy reference (this is what every metric in §7.1 reads from) |
| **Migrations** | Additive: streak/event tables |
| **Tests** | Streak maths across timezones and DST; recap image omits amounts unless opted in |
| **Acceptance** | Rewards the habit of logging, not of spending less (F10) |

### M12 · Export, deletion and compliance (F15) — 1.5 weeks

| | |
| --- | --- |
| **API** | `GET /v1/me/export` (CSV + PDF) via worker; `DELETE /v1/me` with full erasure inside 30 days; `Consent` records per purpose; audit log for admin/org-admin actions; rate limiting per user and per IP; field-level encryption for notes and counterparties |
| **Web** | Export and delete-account flows in settings; privacy notice |
| **Docs** | **DPIA (required before launch)**; NDPA data-subject-rights runbook; sub-processor register incl. AWS region and AI providers; breach procedure |
| **Migrations** | Additive: `consents`, `audit_logs` |
| **Tests** | Export completeness vs database; deletion leaves no residue (including S3 and queues); consent state transitions |
| **Acceptance** | Export all entries as CSV/PDF; delete account and all data within 30 days (F15) |
| **Flags** | NDPC registration at the correct tier and the DPIA are **launch blockers**, not polish |

### 6.1 Timeline

| Track | Weeks |
| --- | --- |
| M0–M4 (foundations → parser) | 9.5 |
| M5–M9 (budgets → assistant) | 8 |
| M10–M12 (alerts → compliance) | 4 |
| **Phase 1 total** | **~21.5 weeks (≈5 months)** |
| M2b if activated | +1–2 |

Fits the PRD's six-month goal horizon with roughly three weeks of slack.

---

## 7. Parser parity: the plan's biggest risk

The PRD accepts parser duplication deliberately, which is a sound call for repo independence. But it
creates one failure mode worth naming: **the two parsers drifting**, which surfaces to users as wrong
amounts in their diary — the one thing a money diary cannot get wrong.

Mitigation, built into M4:

1. **Fixtures are the contract, even though code is not shared.** `phrases.v1.json` is byte-identical in both repos, verified in CI by checksum. Versioned filename, never edited in place — a new set is `phrases.v2.json`.
2. **The API is authoritative.** The web copy exists only for instant optimistic preview. Every entry is reconciled against the API's parse on sync, and the API's result wins.
3. **Parity test in both pipelines.** Both repos run the full set; web additionally asserts its result matches a recorded expected-output file generated by the API.
4. **Divergence is allowed only downward.** Web may decline to parse (fall back to the full form); it must never produce a *different* answer.

This keeps PRD §4.2's independence while making drift a CI failure rather than a user-visible bug.

---

## 8. Conflict register (PRD §8.4 step 6)

| # | Conflict | Severity | Resolution |
| --- | --- | --- | --- |
| **C1** | `Account` means two different things: NextAuth OAuth links (existing) vs money channel (PRD §5.1) | High | M1 renames legacy to `OAuthAccount`; M2 creates the money-channel `Account`. Hard ordering dependency between M1 and M2 |
| **C2** | STRICT `prisma` forbids destructive migrations, but amounts move Float → integer kobo | High | Resolved by design: `Entry` is a **new** table, so all Phase 1 migrations are additive. Only M2b is destructive, and only under a written plan (§1.1) |
| **C3** | Auth0 replaces NextAuth, but existing users hold bcrypt passwords and OAuth links | Medium | If data is preserved, M2b's Auth0 bulk import **must** run before legacy auth is dropped. On a clean cut, no issue |
| **C4** | F12 (ajo) and F14 (billing) sit closest to the non-custodial rule | High | Both Phase 2. `groups` records contributions only; `billing` is subscription-only and never stores card data. STRICT CLAUDE.md on both; any task implying custody is blocked at review |
| **C5** | `/goals` routes exist with no `Goal` model, and the PRD has no goals concept | Low | Decide in M5: map onto budgets or retire. Do not carry an undefined concept forward |
| **C6** | Current `sw.js` is cache-first on every request | Medium | Retire, do not port. It can serve stale HTML and interfere with auth redirects |
| **C7** | `site.webmanifest` has empty `name`/`short_name` | Low | App is not properly installable today despite F3 being P0. Fixed in M3 |
| **C8** | Web could hand-write API types and drift from the contract | Medium | STRICT `src/lib/api`: generated client only, regeneration enforced in CI |
| **C9** | PRD orders notifications before budgets, but F9's alerts are per budget | Low | Budgets moved to M5, ahead of M6. Flagged rather than silently resequenced |

---

## 9. Dedicated agents

A roster mapped onto the STRICT module boundaries, so each agent's authority matches a CLAUDE.md
that already defines its rules. Defined as `.claude/agents/*.md` in each repo.

| Agent | Scope | Why it earns its own definition |
| --- | --- | --- |
| `api-module` | One NestJS module at a time | Must read the module's CLAUDE.md first; STRICT modules need interface changes stated explicitly |
| `prisma-migration` | `prisma/` only | Additive-only discipline and the written-plan requirement are easy to violate by accident |
| `parser` | Capture parsers + fixtures, **one definition per repo** | Strictest parity requirement (§7). Defined separately in each repo because PRD §8.1 forbids editing both in one session; the shared fixture checksum enforces parity |
| `web-feature` | `src/features/*` | Bundle budget and offline rules must be honoured per change |
| `offline-sync` | `src/features/offline-sync` | STRICT: must never drop unsynced entries |
| `docs` | `pennyplan-docs` | Keeps developer and non-technical registers distinct |
| `security-review` | Both repos, read-only | Reviews against §6.2: userId scoping, signature verification, PII stripping, no secrets |

Two rules to encode in every definition, from PRD §8.1: **one repo at a time** (if a change needs both,
the API ships first and the web side is filed as a follow-up), and **read the nearest CLAUDE.md before
editing**.

I'd set these up at the end of M0, once the CLAUDE.md files they depend on exist.

---

## 10. Open questions carried from PRD §7.3

| Question | Blocks | Needed by |
| --- | --- | --- |
| Which existing tables/fields are kept, migrated or retired? | Partly answered in §2 and §5; final call needs production row counts | M2b decision |
| Which STT and LLM providers (hosted vs self-hosted N-ATLaS)? | M8, M9 | Start of M8 |
| Which WhatsApp Business number and Meta Business account? | M7 | Start of M7 |
| Does the 2025 survey spreadsheet change default categories or personas? | Category seed in M2 | Start of M2 |
| Which 1–2 pilot organisations for Phase 2? | F13 | After Phase 1 |

Two more this plan surfaces:

| Question | Blocks |
| --- | --- |
| ~~API host~~ **Decided (Oct 15): Vercel.** HTTP API as a Vercel Function (zero-config NestJS); queue workers as Vercel Daemons (public beta: production only, no preview, no autoscaling); Redis external. Accepted risks and mitigations in docs ADR 0004. **Still open:** which Redis provider, and the closest region for Nigerian users | M6 |
| ~~Is the Neon WebSocket adapter the right fit for long-lived queue workers?~~ **Resolved:** use the `pg` adapter (ADR 0002) | ~~M6~~ |

---

## 11. Immediate next steps

1. Commit the pnpm + Prisma 7 baseline (currently uncommitted).
2. ~~Confirm production row counts~~ Answered: up to 21 live users, so M2b is in. Still needed: exact row counts per table, for the reconciliation baseline.
3. Approve this plan, or mark the milestones you want resequenced.
4. Start M0: create the three repos, scaffold, and write all 14 CLAUDE.md files before any feature code.
