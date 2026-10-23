# api client - CLAUDE.md
STRICT: yes

## Purpose
The single, typed way the web app calls `pennyplan-api`. Types are **generated** from the API's OpenAPI spec so the two repos can never drift.

## Rules (must)
- `schema.d.ts` is **generated**. Regenerate it with `pnpm api:generate`; commit the result.
- Call the API only through `createApiClient()` in `index.ts`.
- Regenerate whenever the API's contract changes, in the same pull request as the code that uses it.
- Read the base URL from `NEXT_PUBLIC_API_URL`; never hard-code a host.

## Never
- **Never hand-edit `schema.d.ts`.** If a type is wrong, fix the API and regenerate.
- Never hand-write or copy a request/response type that the API already defines.
- Never call the API with raw `fetch` from feature code.
- Never put tokens or secrets in this folder.

## Interfaces
`createApiClient(baseUrl?)` returns an `openapi-fetch` client typed by `paths`. Authentication is added in M1.

## Data
None stored here.

## Testing
`pnpm typecheck` must pass after regeneration; a contract change that breaks a caller must fail the typecheck, which is the point of generating the types.

## Related
Root `CLAUDE.md`; API root `CLAUDE.md` (OpenAPI section); PRD section 4.2.
