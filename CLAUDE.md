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
This repo was the whole v1 app and is **still deployed**. The server-side v1 code (`actions/`, `data/`, `app/api/`, `auth.ts`, `scripts/`, `prisma/`) is **legacy and is being removed milestone by milestone** as the API takes over each concern. Rules:
- **Do not extend legacy server code.** New server behaviour goes in `pennyplan-api`.
- **Delete a legacy file in the same change that replaces it** with a call through `lib/api`.
- Do not delete legacy code that has not been replaced: production still depends on it.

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
