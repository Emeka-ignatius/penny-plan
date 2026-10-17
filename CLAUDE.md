# pennyplan-web - CLAUDE.md
STRICT: no

## What this repo is
The **PennyPlan web app (PWA)**: the user-facing half of PennyPlan v2, a non-custodial expense diary for people with low and irregular incomes. It is installable, offline-first, and works on a 2 GB-RAM Android phone over 3G.

## The non-custodial rule (hard)
PennyPlan **never holds, moves, collects, saves or lends money**. The UI must never imply otherwise. Ajo/esusu screens (Phase 2) record contributions only and must say so. A task that would change this is stopped and raised at PRD review, not built.

## What lives where
| This repo (`pennyplan-web`) | The other repo (`pennyplan-api`) |
| --- | --- |
| Next.js PWA, service worker, offline outbox, generated API client, UI | API, queue workers, Prisma schema + migrations, OpenAPI spec |

- **The API contract is the boundary.** Types come from the API's OpenAPI spec via `pnpm api:generate`. Never hand-write or hand-copy a request/response type.
- **One repo at a time.** Never edit the API repo from here. If a change needs the API, the API change ships first and this repo's change follows as a separate task.
- The API is versioned under `/v1`. Point the app at it with `NEXT_PUBLIC_API_URL`.

## Migration state (read this first)
This repo was the whole v1 app. The v2 rebuild happens on branch **`feat/upgrade-v2`** and nothing reaches `main` (production) until the owner has tested it. The last production commit is tagged **`v1-final`**.

On this branch the v1 server code, the NextAuth-dependent shell and the feature screens live in **`legacy/`**. It is **reference only**, excluded from the build, lint and typecheck. Only the landing page, theme, UI kit (`components/ui`) and install prompt remain live. Rules:
- **Do not import from `legacy/`, fix it, or extend it.** Port a screen by rebuilding it against `lib/api` in the live tree.
- **Delete the legacy file in the same change that replaces it.**
- **Re-add dependencies when you port.** Packages used only by legacy screens (forms, charts, dates, tables) were removed; check `git show v1-final:package.json` for the old versions, and mind the bundle budget before adding any.
- Legacy server logic is ported in the **API** repo, not here.

## Stack
Next.js (App Router), React, TypeScript, Tailwind. Target: TanStack Query for server state, Redux Toolkit for local/offline state, Workbox PWA, Dexie/IndexedDB outbox, Auth0 (M1). pnpm 10.

## Commands
```bash
pnpm install
pnpm dev                 # http://localhost:3987
pnpm lint && pnpm typecheck
pnpm build
pnpm api:generate        # regenerate lib/api/schema.d.ts from the API's openapi.json
```
`pnpm api:generate` reads `../penny-plan-backend/openapi/openapi.json` by default; set `OPENAPI_SOURCE` to a path or URL to override.

## Standards
- **Performance budget:** first route under 200 KB gzipped JS, interactive under 5 s on 3G. Check the bundle before adding a dependency; prefer small libraries.
- **Offline:** logging and viewing recent entries must work offline. Entries get client UUIDs and go through the outbox.
- **Accessibility and low-end devices:** large touch targets, readable contrast, no animation that blocks interaction, nothing that assumes fast hardware.
- **Language:** plain, local, never shaming. Overspending is shown, not scolded.
- **State boundaries:** TanStack Query owns server state; Redux owns local/offline state. Do not duplicate server data into Redux.
- Money is **integer kobo**, never a float. Format for display only at the edge.

## Parser
The web copy of the amount/phrase parser is a **light preview only**; the API's parser is authoritative. It may decline to parse but must never give a different answer than the API. It is tested against the same `phrases.v1.json` fixture as the API (byte-identical, checksum-verified). Never edit a published fixture; add `*.v2.json`.

## Nested CLAUDE.md files (read the nearest one before editing; it overrides this file)
| File | Strict | Governs |
| --- | --- | --- |
| `features/offline-sync/CLAUDE.md` | yes | Outbox format, conflict rules, never drop unsynced entries |
| `lib/api/CLAUDE.md` | yes | Generated API client only |

## Related
PRD and plan: `penny-plan/docs/v2/` (`IMPLEMENTATION_PLAN.md`). API conventions: `pennyplan-api/CLAUDE.md`.

## Experience (hard rules)
Every detail is part of the product: error wording, button states, empty screens.
- **Words:** every message comes from `lib/messages` (`messages.ts` for problems, `copy.ts` for everything else). Never write user-facing text inline. Tests ban jargon (kobo, token, API, status codes) and blame (invalid, wrong, failed, error). Say what happened, then what to do. Reassure when true: "saved on your phone" is a good state.
- **Money:** people type and read naira. Never show kobo. Convert with `lib/money.ts` only.
- **Never lose what a person typed.** A failed read or save keeps the box filled. Undo beats "Are you sure?".
- **Buttons:** at least 48 px tall, a visible busy state ("Saving…") and disabled while busy, labelled by what they do.
- **Offline is normal, not an alarm.** Logging works with no signal; show calm status, not red errors. Sign-in expiry keeps the outbox and offers one clear "Sign in" button.
- **Pidgin lines** (`PCM`) are a first pass and need a native speaker's review before launch.
