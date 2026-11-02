# Plan: PennyPlan on phones (Play Store first)

Status: drafted 1 Nov 2026. Recommendation only; nothing is built. Decisions are in section 7.
Related: `IMPLEMENTATION_PLAN.md`, `app/manifest.ts`, backend `CLAUDE.md`.

## 1. The question

The owner wants a mobile app and asked whether it needs a new project, whether the backend can be reused, and whether the Google Play fee is worth it (an APK on its own is the fallback).

## 2. Answers up front

- **The backend is reused as it is.** The mobile app talks to the same API with the same sign-in. No second backend.
- **The Play Store fee is small:** a **one-time US$25** Google Play developer account. (Apple is US$99 **a year**; that is the expensive one, and it can wait.) An APK shared by link works but phones show warnings, gets no automatic updates and no store listing, so it is only good for early testers.
- **There are three ways to build it.** They differ a lot in cost and in how long they take (section 3).

## 3. The three routes

| | A. Android app wrapping the PWA (Trusted Web Activity) | B. Capacitor shell around the same web app | C. A real native app (Expo / React Native) |
| --- | --- | --- | --- |
| What it is | The live website, opened full screen with no browser bar, listed in Play Store | The web app inside a native shell with access to phone features | A new app with its own screens, sharing the API |
| New project? | A tiny one (a config and a build), no new UI | A new small project that points at the web app | A **new project**, new UI code |
| Reuses the web screens | 100% | Mostly | Almost none (logic and types yes, screens no) |
| Time | **Days** | 1 to 3 weeks | 2 to 4 months for today's features |
| iPhone | No | Yes, but Apple may refuse an app that is "just a website" | Yes |
| Push, camera, share | Web push and camera as in Chrome | Native push, camera, share | Everything, best feel, widgets |
| Updates | Ship the website, phones update instantly | Same, plus store updates for the shell | Store review on every change |
| Risk | Low | Medium (store rejection) | Highest (cost, two code bases to keep in step) |

## 4. Recommendation

1. **Now: route A, Android on the Play Store.** The web app already has what Google checks: standalone manifest, maskable icons, a service worker, HTTPS. What is missing:
   - a `/.well-known/assetlinks.json` file that proves the app and the website belong together;
   - a store listing: name, short and long description, 512 px icon, a 1024x500 banner, at least 4 phone screenshots, a privacy-policy link (we have one), and the data-safety form;
   - a signed Android bundle built with Google's free tool (Bubblewrap / PWABuilder).
   This puts PennyPlan where Nigerians look for apps, with **no new UI to maintain**, and every web fix reaches the Play Store version at once.
2. **Meanwhile: share the first build as an APK** with a handful of testers, to catch problems before the store.
3. **Later (after real people use it): route C for the parts the web cannot do well**: a home-screen widget for "add a note", a share target ("share a bank alert to PennyPlan"), reading bank SMS only with permission and consent, offline-first storage. Do this as a **new sibling project** (`penny-plan-mobile`, next to `penny-plan` and `penny-plan-backend`) using the same API types. Not before the product is steady, because it doubles the screens to build and test, and every app-store review slows each fix.
4. **iPhone:** keep using the installed web app (Add to Home Screen) until route C. Apple's yearly fee and review are not worth paying for a wrapper.

## 5. Google Play account: what to expect

- **Pay once (US$25)**, verify your identity (government ID), and add a contact address and phone.
- **A personal account** made recently must first run the app in a **closed test with a minimum number of testers (currently about 12) for 14 days** before it can go public. Confirm the current numbers in the Play Console when you register. Start this early: it is the main delay.
- A **company account** needs a registered business and a D-U-N-S number (free, takes days to weeks) but skips the tester rule. A personal account is fine to start.
- **Review** takes from a few hours to a few days. The privacy policy and data-safety form must match what the app really does (we collect an email, entries, receipt photos only while reading, and optionally a WhatsApp number).
- Money apps get extra attention: the listing must say clearly that PennyPlan **does not hold or move money** (it is a diary), as the Terms already do.

## 6. Steps, in order

1. Register the Play Console account (you; needs ID and the fee).
2. Add the digital-asset-links file and confirm the web app passes Lighthouse's installable checks.
3. Build the signed bundle (`.aab`) and a test `.apk` with PWABuilder / Bubblewrap.
4. Prepare the listing: copy in English (and Pidgin later), icon, banner, screenshots, data-safety answers.
5. Closed test with 12 or more testers for 14 days (friends, the early users, the community).
6. Promote to production.
7. Add a "Get it on Google Play" button and a small install prompt on the website.

Items 2 to 4 I can do in the repository once a Play account exists. The account, the fee and the tester group are yours.

## 7. Decisions needed from the owner

1. **Route A now, route C later?** (Recommended: yes.)
2. **Personal or company Play account?** (Recommended: personal, to start sooner.)
3. **Package name** (for example `ng.com.pennyplan.app`). It cannot be changed later.
4. **Who are the 12 testers?** Start collecting names and Google-account emails now.
