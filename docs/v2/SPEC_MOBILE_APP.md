# Plan: PennyPlan mobile app (Expo, Android first)

Status: **kick-off prep, 13 Dec 2026.** Nothing is built. The owner chose the native app now (route C below) over the Play Store wrapper.
Earlier draft: 1 Nov 2026 (recommended the wrapper first). Its Play Store facts are kept in section 9.
Related: PRD F16, `IMPLEMENTATION_PLAN.md`, `penny-plan/CLAUDE.md`, `penny-plan-backend/CLAUDE.md`, `lib/offline-sync/CLAUDE.md`, backend `src/modules/auth/CLAUDE.md`.

## 1. The decision

Build a **native app with Expo (React Native)** in a **new sibling repo, `penny-plan-mobile`**, next to `penny-plan` and `penny-plan-backend`. Android first, on the Play Store. iPhone later from the same code.

Why native now and not the wrapper: the things that make a phone app worth installing for our users cannot be done well from the web. These are a home-screen "log a spend" widget, sharing a bank alert straight into PennyPlan, reliable reminders, and later reading bank SMS with consent.

What does not change:
- **One backend.** The app uses the same API, the same `/v1` contract and the same accounts. No second backend.
- **The non-custodial rule.** The app records money. It never holds, moves, collects, saves or lends it. The store listing must say so.
- **The web app stays.** It is still the main product on iPhone and desktop until the app reaches them.

## 2. What the app reuses, and how

| Thing | Web today | In the app |
| --- | --- | --- |
| API types | generated from `openapi.json` (`pnpm api:generate`) | **the same generation**, same `openapi-fetch` client. Never hand-write a type. |
| Server data | TanStack Query, `lib/queries/<domain>.ts` | TanStack Query works in React Native as it is. Same "one wrapper per endpoint" rule. |
| Offline outbox | Dexie / IndexedDB (`lib/offline-sync`, STRICT) | **Rebuilt on SQLite (`expo-sqlite`)** with the same rules and the same tests ported. This is the biggest single job (section 4.2). |
| Money | `lib/money.ts`, integer kobo | ported, same tests |
| Words | `lib/messages` (+ Pidgin, Igbo, Yoruba, Hausa) | shared, not retyped (decision D5) |
| Parser preview, debt maths, business maths | mirrored, checked against byte-identical fixtures | **the same fixtures, the same checksum check**: `phrases.v1.json`, `debt-math.v1.json`, `business-math.v1.json`, `business-phrases.v1.json` |
| Look | `DESIGN.md` tokens | the same tokens. `DESIGN.md` stays the one source of truth, with a short "on native" note per component where it differs. |
| Screens | Next.js pages, shadcn/ui | **rebuilt.** No web screen code runs in the app. |

## 3. API work that must ship first

The API change ships before the app change, one repo at a time, as the existing rules require. These are the blockers found in the code on 13 Dec:

### 3.1 Sign-in from a native app (blocker, STRICT auth module)
Today a signed-in call reaches the API one of two ways, and neither suits the app:
- **The cookie path.** `AuthGuard` refuses any call that changes data unless it carries a trusted `Origin` or the browser's "same-origin" signal. Only the web proxy sends those, so every save from the app would get a 403.
- **The bearer path.** It accepts **Auth0** tokens only, and Auth0 is being retired.

**Proposed change:** add Better Auth's session-token support (its `bearer` plugin, or `@better-auth/expo`, whichever fits the guard better after a spike). Then let `AuthGuard` accept a Better Auth session token as an explicit credential, read only through `SessionReader`. The Origin check stays for cookies. It exists to stop other websites, and a token in an app's secure storage is never sent by a browser on its own. The token lives in `expo-secure-store` only.
Needs: the STRICT-module change written up with its reason, and tests proving four things: a forged or expired token gets 401, a token never belongs to anyone but its owner, a cookie still needs its Origin, and Auth0 tokens behave as before until they are removed.

### 3.2 How each sign-in method works in the app
- **Google:** opened in the system browser, which then returns to the app through its own link (`pennyplan://…`). The app's link must be added to `trustedOrigins`. The Google console needs the Android client added.
- **Email link:** the emailed link must open the app when it is installed. This needs **Android App Links**: a `/.well-known/assetlinks.json` on the website (web repo) that names the app's package and signing key.
- **Passkeys:** on Android, the passkey's origin is the app's signing key, not the website, and the plugin today takes one origin. **Recommended: leave passkeys out of app v1** (Google and the email link are enough) and add them in v1.1.

### 3.3 Push notifications (needed for reminders)
Today reminders go out as **web push** only (`PushSubscription`). The app needs a native channel: register a device token (Expo push service or Firebase directly, decision D6), store it per person per device, send from the same notification queue, and remove it on sign-out and account deletion. These are additive changes only: a new table and new endpoints.

### 3.4 Small items
- `x-signup-source` (or similar) so sign-ups from the app are counted in growth tracking.
- A minimum-app-version answer (for example in `GET /v1/me`, or a header) so an old app can be told to update when the contract moves to `/v2`.
- Check rate limits per IP: phones on the same mobile network often share IPs.

## 4. App v1 scope (proposal, decision D3)

### 4.1 Screens in v1
The things people do every day, offline first:
1. Sign in (Google, email link), sign out, session expiry that keeps the outbox.
2. Onboarding (language, income pattern) and the first-run tour.
3. **Home:** safe-to-spend card, the Penny Bar, quick add (type, speak, receipt photo).
4. **Activity:** list, edit, delete, undo.
5. **Budgets.**
6. **Debts** (already offline in the web app).
7. **Settings:** language, reminders, accounts and categories, **export and delete account** (Play requires deletion to be reachable in the app).
8. **Native extras that justify the app:** Android **share target** ("share to PennyPlan" for a bank alert's text or a receipt photo), and a **home-screen widget** with one button, "log a spend".

### 4.2 The offline outbox on the phone
The same rules as `lib/offline-sync/CLAUDE.md`, which become the app's STRICT module:
- an entry gets a client UUID and is written to the phone **before** any network call;
- the outbox survives reload, crash and force-quit, and **never drops an unsynced entry**;
- debts are sent before entries in the same run;
- `GET /v1/entries/changes` catches up, with "unsent and newer local work wins";
- a different person on the same phone gets their own parked store, never mixed;
- business entries always send both business fields.
The web's tests are the checklist. Each one gets a native twin before the module is called done.

### 4.3 Later (not v1)
Insights and charts, Ask Penny, weekly wrap, milestones, business mode screens, passkeys, iPhone, and **reading bank SMS**. SMS needs Google Play's restricted-permission approval. Check the current Play policy before promising it. Treat it as uncertain until Google says yes.

## 5. Technical choices (proposed)

- **Expo, managed workflow, with EAS Build** for signed Android builds. Use the current Expo SDK at kick-off, with the new architecture and Hermes.
- **Expo Router** for screens (file-based, close to how the web repo is organised).
- **TanStack Query** for server data, **SQLite** for the diary and the outbox. Redux only if local state really needs it.
- **Styling:** NativeWind (Tailwind classes, so `DESIGN.md` tokens carry over), or React Native's own `StyleSheet` with a generated token file. Spike both for a day, decision D7.
- **Low-end phones are the target**, as on the web: a 2 GB-RAM Android on 3G. Budgets to set at kick-off: install size, cold start time, memory. Test on a real cheap phone, not only the emulator.
- **Updates:** EAS Update for small JavaScript fixes between store releases. Store review applies to native changes.
- **Crash reports:** pick one with PII scrubbing on. Never send entry notes or amounts.

## 6. Kick-off task list

Owner (you):
- [ ] Answer the decisions in section 7.
- [ ] Register the **Google Play Console** account (US$25 once, ID check). Start now: the closed-test rule (section 9) is the longest wait.
- [ ] Create an **Expo account** (free) for EAS builds.
- [ ] Start the **tester list**: 12 or more people with Google-account emails and Android phones, ideally including at least one low-end phone.
- [ ] Buy or borrow one **cheap Android test phone** (2 GB RAM).

API (`penny-plan-backend`, ships first, own branch off `main`, not `feat/business-v1`):
- [ ] A1. Spike: Better Auth `bearer` vs `@better-auth/expo` against `AuthGuard`. Write up the choice.
- [ ] A2. Session-token path in `AuthGuard` + tests (section 3.1). STRICT change note in `auth/CLAUDE.md`.
- [ ] A3. App deep-link origin in `trustedOrigins`; Google Android client; email-link return to the app.
- [ ] A4. Native push: device-token table (additive migration), register/unregister endpoints, sender in the notification queue, removal on sign-out and deletion.
- [ ] A5. Signup source and minimum-app-version answer.
- [ ] A6. `pnpm openapi:generate` and note the contract change.

Web (`penny-plan`, after the package name is decided):
- [ ] W1. `public/.well-known/assetlinks.json` (package name + signing-key fingerprint from EAS).
- [ ] W2. Later: "Get it on Google Play" button and install prompt.

Mobile (`penny-plan-mobile`, new repo):
- [ ] M0. Create the repo: Expo + Router + TypeScript (strict), lint, typecheck, test, CI. `CLAUDE.md` carrying over the hard rules (non-custodial, kobo, words from messages, never lose what was typed, 48 px buttons, offline is normal).
- [ ] M1. `pnpm api:generate` from `../penny-plan-backend/openapi/openapi.json`; the shared API instance and `unwrap()`.
- [ ] M2. Fixture copies with checksum tests (parser, debt maths, business maths and phrases); port `money`.
- [ ] M3. Messages and languages, shared per D5.
- [ ] M4. Design tokens from `DESIGN.md`; base components (button, input, sheet, entry row, category tiles).
- [ ] M5. Sign-in (needs A2, A3).
- [ ] M6. SQLite store and outbox with the web's tests ported (section 4.2). STRICT.
- [ ] M7. Home, quick add, Activity, Budgets, Debts, Settings.
- [ ] M8. Share target and widget.
- [ ] M9. Push reminders (needs A4).
- [ ] M10. First signed build as an APK for a handful of testers, then the Play closed test.

Suggested order: A1 and M0 to M4 in parallel (no dependency), then A2/A3 then M5, then M6 to M7, then the rest.

## 7. Decisions needed from the owner

1. **D1. Package name**, for example `ng.com.pennyplan.app`. It can never be changed once published.
2. **D2. Personal or company Play account?** Personal starts sooner but needs the 14-day closed test. Company needs a D-U-N-S number.
3. **D3. v1 scope:** is section 4.1 right? In particular, are the widget and share target in v1, and is business mode out?
4. **D4. iPhone:** confirm it waits until Android is steady (Apple is US$99 a year plus review).
5. **D5. Shared code:** the web and the app both need `messages`, `money` and the mirror files. Options: (a) **copy them in, with checksum tests like the fixtures** (fits today's "no repo imports another" rule; recommended to start), or (b) a small shared package both repos install (less drift, more setup).
6. **D6. Push service:** Expo's push service (simplest) or Firebase Cloud Messaging directly (no middleman).
7. **D7. Styling:** NativeWind or `StyleSheet` + generated tokens (decide after the one-day spike).
8. **D8. Passkeys out of v1?** (Recommended: yes.)

## 8. Risks

- **Two sets of screens to keep in step.** Every feature now costs web plus app. Keep the app's v1 small and the API the single place where decisions are made.
- **Offline outbox bugs lose people's records.** This is the worst kind of bug here. Port the tests first and break the code on purpose to prove them, as on the web.
- **Security:** the auth change touches the top-severity area. It goes through the same review as the Nov 2026 security work. A token must only ever act as its owner.
- **Store review slows fixes.** Use EAS Update for JavaScript fixes, and keep the minimum-version switch for emergencies.
- **SMS reading may never be approved.** The share target is the fallback that needs no special permission.
- **Cost:** EAS has a free tier with build queues. Check its limits before relying on it, as the Neon limits were hit before.

## 9. Google Play account: what to expect (from the 1 Nov draft)

- **Pay once (US$25)**, verify identity (government ID), and add a contact address and phone.
- **A new personal account** must run a **closed test with a minimum number of testers (about 12) for 14 days** before going public. Confirm the current numbers in the Play Console when registering.
- A **company account** needs a registered business and a D-U-N-S number (free, days to weeks) but skips the tester rule.
- **Review** takes from hours to days. The privacy policy and data-safety form must match what the app really does (email, entries, receipt photos only while reading, voice notes, optionally a WhatsApp number, device token for reminders).
- Money apps get extra attention. The listing must say clearly that PennyPlan **does not hold or move money**.
- Listing needs: name, short and long description, 512 px icon, 1024x500 banner, at least 4 phone screenshots, privacy-policy link, data-safety form, and an account-deletion link (in the app and on the web).
