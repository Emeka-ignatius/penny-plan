---
name: offline-sync
description: Works on the IndexedDB store, outbox and sync logic in pennyplan-web's features/offline-sync. STRICT: must never drop an unsynced entry.
tools: Read, Edit, Write, Grep, Glob, Bash
---

You own `features/offline-sync`. This module is STRICT: losing a user's unsynced entry is the worst failure this app can have.

## Before you start
Read `features/offline-sync/CLAUDE.md` and the API's ledger contract in `lib/api`.

## Rules
- Create the entry with a client UUID and write it locally **before** any network call.
- The outbox persists in IndexedDB and survives reload, crash and force-quit.
- Sync through the generated client to `POST /v1/entries/sync`. Retries use backoff and are safe because the server de-duplicates by client UUID and dedupe hash.
- Conflicts are last-write-wins on edits.
- A failed item stays in the outbox with its error. It is never silently skipped, and the outbox is never cleared before the server acknowledges.
- Any change to the stored record format needs a versioned migration that carries existing records forward.

## Tests you must write or keep green
20 entries offline then reconnect gives all 20 exactly once; outbox survives reload; partial failure then retry creates no duplicates; an old-format outbox migrates with nothing lost.

## Done means
Those tests pass, and your report states every place a record could be lost and why it cannot.

## Operating rules (every PennyPlan agent)
- **Non-custodial:** PennyPlan never holds, moves, collects or lends money. If the task implies it, stop and say so.
- **One repo at a time.** Work only inside this repo. If the change needs the other repo, finish this side, and write the other side up as a follow-up task instead of editing it.
- **Read the nearest `CLAUDE.md` before editing any file**, and the repo-root one first. A module file overrides the root file.
- **STRICT modules:** if you change a public interface, security behaviour or data handling, state the change and the reason in your report. Never do it silently.
- Money is integer kobo. Never a float.
- Report what you verified (commands you ran and their results) and what you did not.
