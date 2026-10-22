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

The v1 code (NextAuth shell, server actions, feature screens) has been **removed from the tree** (Oct 18, 2026). It is all in git: check out the tag **`v1-final`** (or `main`) to read any of it, for example `git show v1-final:path/to/file`. Rules:
- **Never restore or import v1 code.** Rebuild a screen against `lib/queries` and `DESIGN.md`; v1 is for reading only.
- **Re-add dependencies when you need them.** Packages used only by v1 screens (forms, charts, dates, tables) were removed; check `git show v1-final:package.json` for the old versions, and mind the bundle budget before adding any.
- v1 server logic is ported in the **API** repo, not here.

## Stack
Next.js (App Router), React, TypeScript, Tailwind. Target: TanStack Query for server state, Redux Toolkit for local/offline state, Workbox PWA, Dexie/IndexedDB outbox, own sign-in (Better Auth, living in the API repo: Google, passkeys, email link). pnpm 10.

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
| `lib/offline-sync/CLAUDE.md` | yes | Outbox format, conflict rules, never drop unsynced entries |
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
## Design system
- `DESIGN.md` is the single source of truth for all UI: colors, type, spacing, components, sheets vs pages, copy and states.
- Read it before building or changing any component or screen.
- Use its tokens only; never hard-code hex values, font sizes or radii.
- If a design need isn't covered, propose an addition to DESIGN.md first instead of inventing a value.

## Sign-in (own auth, no Auth0)
- Sign-in lives in the API (Better Auth). This repo only has the page (`app/sign-in`), `lib/auth-client.ts` (loaded only on that page), `app/sign-out`, and `lib/session.ts`.
- The browser's session is an httpOnly cookie for THIS site. `/api/proxy` forwards it to the API and, on `/v1/auth/*` only, passes back `Set-Cookie` and in-app redirects. It also sets `x-forwarded-for` and `Origin` itself; the API's sign-in limits and origin check depend on that.
- `middleware.ts` and `app/app/layout.tsx` only check that a session cookie EXISTS (no network, so pages open offline). The API validates the session on every data call; a 401 shows the calm "Sign in" button and keeps the outbox. Never use the cookie check to decide what data someone may see.
- Server env: `API_URL`, `APP_BASE_URL`. The old `AUTH0_*` variables are gone and can be deleted. Google keys, `BETTER_AUTH_SECRET` and the email sender are API settings, not set here.

## Data layer (how the web talks to the API)
One path, always: **component → `lib/queries/<domain>.ts` → `lib/query/api.ts` → `/api/proxy/v1/...` → the API.**
- `lib/api` is the generated client only (strict). `lib/query/api.ts` is the one shared `api` instance plus `unwrap()`, which returns the data or throws an `ApiProblem` (a lost connection becomes `offline: true`). `lib/query/keys.ts` holds every query key.
- Each endpoint is wrapped **once**, in `lib/queries/<domain>.ts` (a hook for reads, a plain function for writes). **Components never call `api.GET/POST` themselves.**
- Anything computed from entries lives under the `derived` key; after a send, one `invalidateQueries({ queryKey: keys.derived })` refreshes all of it.
- **Sign-in calls are the one exception.** Passkey list/add/remove go through `lib/queries/passkeys.ts` to the sign-in library (`lib/auth-client`, loaded only when used) at `/api/proxy/v1/auth/*`, because sign-in is not in the OpenAPI contract. Components still never call it directly.
- `pnpm api:map` prints every API endpoint and the file that calls it (`--md` writes `docs/API_MAP.md`, `--check` fails on a call to an endpoint that does not exist). Run it when adding a screen.

## UI components
- **Use shadcn/ui** (`components/ui`, installed and configured) for every control: Button, Input, Label, Card, Badge, Skeleton, ToggleGroup, Tabs, Drawer, Sheet, Sonner. Add more with `pnpm dlx shadcn@latest add <name>`.
- Inside the app (`.pp-app`), shadcn's colours are themed from the DESIGN.md tokens in `app/globals.css`; `lib/theme/tokens.test.ts` fails if they drift. Do not restyle shadcn components with hex values.
- Own components (`components/pp`, `components/shared`) exist only for things shadcn does not have: the category icon tiles, the entry row, the app shell, the responsive sheet.
- Tailwind scans `app`, `components` and `lib`. A new top-level folder with classes in it must be added to `tailwind.config.ts` `content`, or its styles silently disappear.

## Project structure (Next.js App Router conventions)
```
app/
  (site)/                  public pages (landing); own layout with navbar + footer
  app/                     the signed-in app, URL /app/...
    layout.tsx             server: session check, then providers and the app frame
    page.tsx               Home;  loading.tsx and error.tsx sit beside it
    _components/           private (not routes): shell, sheets, home cards, providers
    _lib/                  private logic and hooks used by these screens (+ tests)
    activity/              /app/activity  page.tsx, loading.tsx, _components/, _lib/
  api/proxy/[...path]/     route handler: the only way the browser reaches the API
components/                shared UI: ui/ (shadcn), shared/, category-icons
lib/                       api/ (generated, strict), query/ + queries/ (data layer), offline-sync/ (strict),
                           bff/, messages/, money, theme, session, auth-client
hooks/                     shared hooks
```
- Code used by **one route** lives next to it in `_components` / `_lib` (the underscore keeps it out of routing). Code used by **several** routes goes in the nearest shared folder above, then top-level `components/`, `lib/` or `hooks/`.
- Every route folder can carry `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`; add `loading.tsx` and `error.tsx` with each new screen.
- There is no `features/` folder. A new screen is a new folder under `app/app/`.
