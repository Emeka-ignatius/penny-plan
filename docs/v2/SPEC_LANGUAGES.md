# Spec: languages, with our users helping us get the wording right

Status: agreed 25 Oct 2026 (decisions in section 14 settled: seed drafts yes, 3 votes, ADMIN reviews, critical lines owner-only).

**Phase 1 built (25 Oct 2026):** `lib/i18n` (language config, `t()` with per-line fallback, the automatic checks, glossary, critical rules), one file per language in `lib/i18n/locales/`, `useT()` in the app, a config-driven language picker in Settings, and `pnpm i18n:status`. The two full-screen asks and the notification notes are the first area moved over (34 English lines; Pidgin drafts waiting for the owner's review). Language codes in the config are the API's own (`PCM`, `YO`, `IG`, `HA`); the files are their lowercase names. The rest of the app's copy still lives in `lib/messages/` and moves over one area at a time (phase 2).

**Phase 2, slice 1 built (25 Oct 2026):** sign-in, setup (onboarding), the desktop setup panels, the fingerprint card and screen, and the guided tours (179 lines) now read from the language system through `useCopy(area)` (`lib/i18n/copy.ts`, `lib/i18n/areas/`). The English copy files in `lib/messages/` stay the place English is edited; `pnpm i18n:extract` copies them into `locales/en.json`, and a test fails if the two disagree. Sample phrases that are deliberately in several languages, example amounts, and the names the tours use to find parts of the screen are skipped on purpose. All 213 Pidgin lines exist as drafts and pass the checks; none is shown until reviewed. Still to move: Home (`copy.ts`), Settings (`settings-copy.ts`) and the error messages (`messages.ts`), which need their plurals and choices rewritten by hand.

## 1. What this is for

PennyPlan is for people whose money life happens in Pidgin, Yoruba, Igbo and Hausa as much as in English. The words on the screen
are part of the product: a line that is stiff, wrong or confusing in someone's own language costs us trust. But we cannot pay
reviewers for every language today.

So the language system has to do three things:

1. **Never show a wrong line.** If we are not sure a line is right in a language, the person sees it in English.
2. **Make it easy for the people who speak the language to tell us what is right**, in a way that feels like a small favour, not a chore.
3. **Be cheap to extend.** Adding a language is a file and a status, not a change to every screen.

## 2. Principles

- **English is the source.** Every line is written in English first. Other languages are measured against it.
- **Trust is earned per line.** A line in another language is only shown once it is *reviewed* (by the owner) or *approved by the community* (see 7). Anything else falls back to English.
- **Fallback is per line, not per screen.** A half-translated screen is better than an English screen when most lines are good, and it is never wrong.
- **Money-critical lines are stricter.** Lines about amounts, deleting data, privacy and consequences stay English until reviewed by the owner, never by votes alone.
- **Asking must never get in the way of the diary.** The ask is quiet, optional, short, snoozable, and never appears over logging, setup or the notification and install asks.
- **Offline first.** Language files ship with the app. Nothing is translated live; no key or service is needed at runtime.
- **No jargon, no blame** rules (`lib/messages/rules.ts`) apply to English as today. For other languages the checks in section 9 apply.

## 3. Languages and their state

| Code | Language | Reviewer | Starting state |
| --- | --- | --- | --- |
| `en` | English | owner | source of truth |
| `pcm` | Nigerian Pidgin | owner | to be completed and reviewed |
| `ig` | Igbo | owner | to be started and reviewed |
| `yo` | Yoruba | community | starts empty, fills through section 7 |
| `ha` | Hausa | community | starts empty, fills through section 7 |

Each language has one entry in a single config (`lib/i18n/languages.ts`):

```ts
{ code: "yo", name: "Yoruba", nativeName: "Yorùbá", dir: "ltr", status: "community" /* "live" | "beta" | "community" | "hidden" */ }
```

- `live`: offered in the language picker. Reviewed lines only, plus approved community lines.
- `beta`: offered in the picker with a small "still being improved" note.
- `community`: **not** in the main picker; reachable from Settings › Language › "Help us add a language". Used while a language is too empty to be useful.
- `hidden`: in the config but nowhere in the app.

Moving a language between states is a one-line change. A language becomes `beta` once it covers the *core set* (section 8) and
`live` once the owner is happy with that coverage.

## 4. How each line is stored

**One file per language**, in `lib/i18n/locales/<code>.json`. English is `en.json` and is the only file that defines the keys.

```json
{
  "home.safeToSpend.title": { "v": "Safe to spend today", "s": "reviewed" },
  "home.hello": { "v": "How far, {name}", "s": "reviewed" }
}
```

- `v` is the wording. Parameters are written `{name}`, `{count}`, `{amount}`; plurals as `{count, one {…} other {…}}`.
- `s` is the state of that line: `reviewed` (the owner), `community` (approved by people, see 7), `draft` (a starting point that is **never shown in the app**, only used in the survey).
- A key missing from a language file is simply untranslated.
- A `src` hash of the English wording is kept with each line. If the English changes, the line is marked `stale` and falls back to English until it is checked again.

Existing copy files in `lib/messages/` are moved over **one area at a time** (sign-in, onboarding, home, settings, tours, primer, legal summaries,
and so on) without changing what English users see. Their tests (jargon, blame, length) keep running against the English text.

## 5. How a line is chosen on screen

```
text(key) =
  language file has key, state is reviewed or community, and not stale  →  that wording
  otherwise                                                              →  English
```

- Resolved once per render with no network and no delay.
- The person's language comes from their profile (already stored; the API already allows `EN PCM YO IG HA`), and from the device on first run.
- Dates, times and money keep the Nigerian formats whatever the language (naira, `en-NG`). Number and date formats per country are out of scope for now (section 12).

## 6. What the person sees in Settings › Language

- The list of `live` and `beta` languages, with each shown **in its own name** (Yorùbá, Igbo, Hausa).
- Under the chosen language, one calm line: **"Translated with help from people who speak it. Some lines are still in English."**, and the share translated ("About 70% in Yorùbá").
- A button: **"Help us get the wording right"** (section 7). Always visible, never a pop-up.
- A button for languages in `community` state: **"Want PennyPlan in your language? Help us start."**

## 7. The survey: how people help

### 7.1 The screen

A short, friendly session in Settings › Language › Help us get the wording right:

- Shows **one line at a time**: the English wording, the wording we currently have (or a draft), and what it appears on ("On the Home screen").
- Two big choices: **"This sounds right"** and **"Say it better"**. "Say it better" opens a text box with the English line above it.
- A "Skip, I'm not sure" always works and costs nothing.
- A session is **10 lines at most**, then a thank-you and the progress ("You helped with 10 lines today"). The person can do another 10, or stop.
- Lines come in this order: the most seen lines first (the core set), then the rest. Lines nobody has confirmed come before lines already confirmed twice.
- It works offline: answers wait on the phone and are sent when there is a connection.

### 7.2 Gentle invitation

- Only to people whose language is not English, who have used the app for **at least 7 days**, and have logged at least a few entries.
- **At most once a month**, as a card on Home (same place and manner as the fingerprint card), never full screen, never over logging, setup, the tours, or the notification and install asks.
- "Not now" snoozes it for 30 days. "Don't ask again" ends it.
- The card says what it is for in one line: "Help us get your language right. Two minutes."

### 7.3 Who may answer

- Only signed-in people whose profile language is that language (not people who have switched to it five minutes ago to vote).
- One answer per person per line per version of the English wording. They can change it later.
- A person's answers are stored against their account so we can block abuse, and for no other reason. The answer text is shown to the owner without the person's name.
- There is no payment or prize. We say thank you on screen.

## 8. When a line becomes trusted

The **core set** is the lines people see most and the lines that carry the product's meaning: the Home screen, logging an entry, the Add sheet, Activity, Budgets, the main Settings screens, the sign-in and first-run screens, the tours and the two full-screen asks. Roughly 250 lines to start. These are surveyed first.

A line becomes `community` (shown to everyone in that language) when:

- **3 different people** answered "this sounds right" for the same wording and nobody has suggested a different wording since; or
- **the owner approves** a suggestion or a wording in the review list (7.4); or
- **2 people** suggested the same new wording and none objected (the first suggestion that reaches 2 matching answers becomes a candidate, which the owner can approve with one tap).

Lines marked **critical** are never promoted by votes alone. The owner has to approve them. The critical list is kept in `lib/i18n/critical.json` and always includes: anything with an amount, deleting data or the account, privacy and agreement lines, sign-in problems, errors that say what was or was not saved, notification lines about budgets. Until approved they show in English.

### 7.4 The owner's review list

A page in the app, **visible only to an owner account** (the `ADMIN` role that already exists), listing, per language:

- lines with a new suggestion (English, current wording, suggested wording, how many people suggested it);
- lines with only "sounds right" votes (to approve in bulk);
- lines where people disagree (some "right", some "better").

One tap to approve a wording, one to reject, one to write your own. Everything is grouped by screen, so it reads like the app.

## 9. Automatic checks (so a bad line can't ship by accident)

Run when a language file changes and when the owner approves a wording. A line that fails is not promoted:

- **Parameters match:** exactly the same `{name}`, `{count}`, `{amount}` as the English line, none missing, none added.
- **Money and numbers match:** every digit sequence and every ₦ amount in the English line appears in the translation.
- **The app's name is spelled "PennyPlan"**, and fixed terms use the glossary (`lib/i18n/glossary.json`: ajo, safe to spend, budget, and so on, each with the wording to use in each language, agreed by the owner).
- **Not much longer than English:** no more than 40% longer on a button or a title, 60% on a paragraph, so layouts do not break.
- **No markup, no links, no phone numbers, no emails** added in a suggestion.
- **Abuse:** a suggestion is rejected if it contains an obvious insult list match, a link, or more than 500 characters. A person can suggest at most 30 lines a day.

## 10. Server text (notifications and emails)

Reminders, budget warnings and the weekly summary are written on the server today, in English. Phase 3 (below) moves them onto
the same files and the same fallback rule, using the language on the person's profile. Until then they stay English, and the
Settings page says so.

## 11. The backend

New table `translation_votes` (the owner can read it all, a person can read only their own):

| Column | Meaning |
| --- | --- |
| `userId` | who answered |
| `lang`, `key`, `sourceHash` | which line, in which language, against which English wording |
| `verdict` | `RIGHT` or `BETTER` |
| `suggestion` | the person's wording, when `BETTER` (max 500 characters) |
| `createdAt`, `updatedAt` | when |

Unique on `(userId, lang, key, sourceHash)`.

Endpoints (all need a signed-in person; limits apply):

- `GET /v1/i18n/survey?lang=yo&limit=10`: the next lines to ask about, never lines the person already answered.
- `POST /v1/i18n/votes`: send answers (many at once, so an offline batch is one call).
- `GET /v1/i18n/review` and `POST /v1/i18n/review/{id}` for the owner only (approve, reject, replace).
- `GET /v1/i18n/coverage`: the share translated per language, for the Settings line.

**Getting approved wording into the app:** approved lines are written into the language files by a script (`pnpm i18n:pull`)
that the owner runs, producing a normal change to review and deploy. This keeps the app offline-first and free of a live
dependency. If waiting for a deploy proves too slow, a later phase can serve approved lines from the API with the files as a fallback.

## 12. Out of scope for now

- Machine translation at runtime, or any paid translation service.
- Right-to-left languages (the config has `dir` so they can be added later).
- Country-specific number, date and currency formats (naira only today).
- Translating the Privacy Policy and Terms (they stay English; a plain-language summary line per language can come later, reviewed by a lawyer or the owner).
- Ask Penny answering in the person's language, and the AI reading voice notes in each language (checked separately, see section 13, phase 4).

## 13. Phases and "done" for each

| Phase | What | Done when |
| --- | --- | --- |
| 1. Foundation | `lib/i18n` (config, loader, `text(key)`), `en.json` from existing copy, per-line fallback, language picker from config, coverage script (`pnpm i18n:status`), automatic checks | English looks and tests exactly as today; Pidgin works through the new loader; a language added by one config line and one file appears in the picker |
| 2. Pidgin and Igbo | The owner reviews the core set in each; moved screens complete | Both reach `live`, core set 100% reviewed |
| 3. The survey | `translation_votes`, survey screen, invitation card, owner review list, `i18n:pull`, automatic checks | A real person can answer ten lines offline; the owner can approve and pull them in; a line with 3 "right" votes appears in that language |
| 4. Yoruba and Hausa | Seed drafts (section 14, Q1) and open the survey for both | Both reach `beta` once the core set is covered |
| 5. Server text | Notifications and emails use the same files | A Pidgin-language person receives a Pidgin reminder |
| 6. Voice and Ask Penny | Test speech reading and parsing per language; Ask Penny in the person's language | A written report per language of what works |

## 14. Decisions for the owner

1. **Seed drafts for Yoruba and Hausa?** Without any starting wording, the survey has to ask people to *write* every line, which gets far fewer answers than "does this sound right?". Recommendation: create first drafts for the core set with an AI model, mark them `draft`, **never show them in the app**, and use them only in the survey. If you would rather start from nothing, say so; the system works either way, just slower.
2. **How many "sounds right" votes?** Proposed: 3. Fewer is faster, more is safer.
3. **Who counts as the owner reviewer?** Proposed: any account with the `ADMIN` role. Say if you want a second person with limited rights (for example one who can approve Hausa only).
4. **A thank-you for helpers?** Proposed: none beyond the on-screen thanks. A small "Language helper" mark is possible later.
5. **Which lines are critical?** The list in section 8 is a start; you should read `critical.json` once it exists and add to it.
6. **Privacy Policy:** a short sentence is needed (answers to the language survey are stored with the account to prevent abuse). I'll add it when the survey ships.
7. **Order of work:** phases 1 and 2 first (they need only you), then 3, so the survey opens when the Pidgin and Igbo screens are already in good shape and the Yoruba and Hausa drafts exist.
