# Spec: Reminders, weekly digest, monthly wrap and gentle rewards

Status: drafted 1 Nov 2026. **All seven decisions in section 12 were answered "yes, as recommended" on 1 Nov 2026.** Built so far (1 Nov 2026): the timing fix (section 3), the new email layout and weekly digest (part C), email on by default with one-tap unsubscribe, the "Remind me at" setting and default quiet hours (part B), and "Nothing spent today", the rest day, the week ring and milestones (part D). and the monthly wrap (part E). Wrap sharing built 2 Nov 2026: a secret link to a counts-only public page (see 6.4). Still to build: the streak lines in WhatsApp replies and reminders (part F) and budgets inside the wrap. **Deploy order matters: run the five database migrations before the new backend** (section 10).
Related: `SPEC_WHATSAPP_FIRST.md`, `SPEC_LANGUAGES.md`, backend `src/modules/notifications/CLAUDE.md`, `src/modules/habits/streak.ts`, PRD F9, DESIGN.md.

## 1. What the owner asked for

1. Reminders must not arrive at midnight. People are asleep.
2. The daily reminder should go to **everyone**, and skip only the people who already logged today. Not only to people who log.
3. Explain how the phone ("PWA") notification works.
4. A **monthly wrap**: by email, and also inside the app when someone opens it in a new month ("View your last month wrap").
5. A better **weekly digest**: the email is too plain.
6. A way to **encourage** people who are consistent, without forcing anyone to spend or log daily: "what do I get for logging 5 days?"

## 2. What exists today (checked in the code, 1 Nov 2026)

| Thing | Today |
| --- | --- |
| Scheduler | An outside timer (cron-job.org) calls one secured address every 10 minutes. Production runs on schedule (checked in the logs). |
| Daily reminder | Planned for **everyone** who has the reminder switched on and at least one way to reach them. At send time it is skipped if they have logged today (`delivery.service.ts`). Time = their usual logging time, kept between **08:00 and 21:00** their time, default **20:00**, never after **22:00**. |
| Weekly digest | Sunday from 18:00, in the person's own time zone. Built from three plain sentences. **Had no latest time** (a test even allowed 23:59): fixed, see section 3. |
| Who actually gets what | A person who never opened Settings gets reminders **on the phone only** (`DEFAULT_PREFS`: push and in-app). **Email, and WhatsApp, are off until the person switches them on.** So "everyone with an email" does not get an email today. This is the real reason many people never hear from us. |
| Phone notification | Only if the person allowed notifications on that device. No allowed device means no push, and nothing replaces it. |
| Email look | One narrow column of paragraphs and one button. No heading, no numbers shown as numbers, no chart. |
| Streak | `computeStreak` already counts logging days (a day not yet over does not break it) and the Home screen has a `StreakCard`. Nothing is earned or shown beyond the number. |

## 3. Fix made now: nothing at night

- The weekly digest is now sent **between 18:00 and 22:00 on Sunday** (their time zone) and never after. A late pass waits for next Sunday instead of arriving at night.
- The daily reminder already could not be sent after 22:00 or before 08:00 in the stored time zone.
- **If a reminder still arrives near midnight**, the cause is one of: (a) the **time zone saved on the profile is wrong** (Settings > Profile shows it, with a "use this device's time zone" button); (b) an **overspending alert**, which is sent soon after the entry that crossed the limit, so someone logging at midnight gets it at midnight (see 4.4); (c) a message from an older release. To find out which, we need the time the message arrived and the time zone in that person's profile.

## 4. Reminders: who, when, how

### 4.1 Who
Everyone who has a way to be reached and has not turned the reminder off. A person who has already logged today (an entry or a "nothing spent today" check-in, section 8) is skipped. This is already true in the code; the gap is the channels (4.2).

### 4.2 Email on by default (needs decision 1)
Today email is off until chosen. To remind everyone with an email address:
- New people get **email on** for the daily reminder, the weekly digest and the monthly wrap, and the sign-up screen says so in one line ("We will email you a short reminder. Change it any time.").
- Existing people with no saved choice get the same. People who saved a choice keep it.
- Every email carries a one-click **unsubscribe** (the `List-Unsubscribe` header, so Gmail shows its own button, plus a link). Unsubscribing switches that channel off in Settings.
- The Privacy Policy gets one sentence saying we email reminders and how to stop them.
- Cost: the email service's free tier is small (about 100 a day). Past a few hundred people a paid plan is needed. A daily email to every person is the single biggest email cost, so the cap in decision 2 applies.

### 4.3 Time
- Keep the person's usual time between 08:00 and 21:00, default 20:00. A small control in Settings, "Remind me at", lets them choose a time (today it is only learned).
- Email goes in the same window. Push and WhatsApp too.

### 4.4 Quiet hours
- Overspending alerts also respect a night window: **default quiet 22:00 to 07:00** for anyone who has not set their own, so a midnight entry gets its alert at 07:00 (still once, still only if the budget is still past that level). This needs a small change to the default and its tests (database tests pin "no quiet hours by default" today), so it is listed in the build order rather than done now.

### 4.5 How the phone notification works (plain words)
1. The person opens PennyPlan on their phone and taps **Allow** on the "Send you notifications?" question. On an iPhone the app must first be added to the Home Screen (Share > Add to Home Screen).
2. The phone's own browser company (Google for Android and Chrome, Apple for iPhone) gives our app a private **delivery address** for that phone. We save it.
3. When a reminder is due our server sends the message to that address. The phone's system shows it, **even when PennyPlan is closed**.
4. Each phone has its own address. A person with two phones gets both. If they block notifications, clear browser data or uninstall, the address stops working and we stop using it.
5. So the phone only reaches people who allowed it on that device. That is why email (and later WhatsApp) matters.

## 5. Weekly digest: a better email

Honest limit first: **email cannot run code**, so "interactive" means large tappable buttons, a clear picture of the week, and links that open the right screen. No forms or animations (most mail apps strip them).

### 5.1 Layout (one column, 600 px, readable on a phone, works in dark mode)
1. **Header:** PennyPlan mark, "Your week", the dates ("20 to 26 Oct").
2. **The number:** "You spent **₦48,200** this week" with a plain comparison ("₦6,000 less than last week", or "about the same"). Never a verdict, never red or green for good or bad.
3. **Seven small bars**, one per day, built from table cells (no images, so nothing is blocked). Days with nothing logged are shown as a small dot, not as a failure.
4. **Top three categories** as short rows with the amount and a thin bar.
5. **One thing noticed** (the existing pattern sentence), one sentence.
6. **Your streak and week:** "5 of 7 days logged", the streak, any badge earned this week (section 8).
7. **Buttons:** "Open this week" (opens Insights), "Add today's spending" (opens the add sheet), and, for people with a linked WhatsApp, "Log on WhatsApp" (opens the chat).
8. **Footer:** why they got it, Settings link, one-click unsubscribe.

### 5.2 Rules
- Numbers come from the app's own totals, never from an AI model (no cost, no mistakes).
- Subject carries one real fact ("You logged 5 days and spent ₦48,200"), not a generic title.
- Pidgin and English through the language system; amounts formatted the same way as the app.
- Plain-text version always included.
- A person who logged **nothing** all week gets a short, kind version ("Quiet week. Nothing to show. Pick it up whenever you like") instead of an empty chart.

## 6. Monthly wrap

### 6.1 What it is
A short, friendly look back at a finished month, shown two ways:
- **In the app:** the first time a person opens PennyPlan in a new month and last month has at least **5 logged days**, Home shows a card: **"Your October wrap is ready"**. Tapping it opens a full-screen set of swipeable cards (like stories), each with one idea. A "Not now" dismisses the card and it stays reachable from Insights ("Past wraps") for as long as the month's data exists.
- **By email:** on the **1st of the month at 09:00** their time (inside the same quiet rules), the same content in the email layout of section 5, with a button "Open your wrap".

### 6.2 The cards
1. **Opening:** "October, in your own words" plus days logged ("You logged 23 of 31 days").
2. **Total spent**, and the change from the month before, stated plainly.
3. **Where it went:** the top three categories as a simple bar.
4. **Your biggest day** and **your quietest stretch** (the longest run of low-spending days), neutral wording.
5. **Streak and badges** earned in the month.
6. **Budget:** how each budget ended (stayed within / went over by), described not judged.
7. **One thing to try** next month (one tip, from our own rules).
8. **Close:** "See you in November" and a share button (see 6.4).

### 6.3 Rules
- Built from the person's entries by the server on request and stored once the month has closed (so it never changes after the month is over, and opens instantly).
- Not shown for a month with fewer than 5 logged days; instead a gentle line in Insights ("Log a few more days and your wrap will appear").
- Never compares the person with anyone else.
- Late entries added for a closed month do not rewrite the stored wrap; a "Refresh" action in Insights rebuilds it.

### 6.4 Sharing
- **Sharing (built 2 Nov 2026):** "Share my wrap" asks the API for a link (`POST /v1/recaps/{period}/share`), which makes `pennyplan.com.ng/w/{22-character token}` and opens the phone's share sheet with it. Anyone with the link, signed in or not, sees a public page (`GET /v1/public/wraps/{token}`, no sign-in) with **counts only**: days logged, best streak, milestone count, from "someone", with a "Start your own" button; WhatsApp, X and others show a matching preview picture. The page reads a copy of the counts taken when the person shared (table `wrap_shares`), never their entries, so it cannot show amounts, categories or a name. One link per wrap; asking again returns the same link with fresh counts; "Stop sharing this wrap" ends it for good (a stopped, mistyped or unknown link all show the same "not valid any more" page); sharing again makes a new link. The link is a secret: anyone it is forwarded to can see the counts. Migration `20261102120000_wrap_shares`.
- The share image (the original idea) shows **badges and counts only** ("23 days logged, 6-day streak") and **never amounts or categories** unless the person ticks "include amounts" on the share screen. Money is private by default.

## 7. Principles for the rewards (read before section 8)

1. Reward **the habit of looking after the diary**, never spending less and never spending more. We are not telling anyone how to live.
2. **No shame, no loss threats.** "Your streak is waiting" is fine; "You will lose your streak!" is not.
3. **A day with no spending counts.** Otherwise the system quietly pushes people to log things that did not happen. A one-tap **"Nothing spent today"** check-in counts as a logged day.
4. **No money, no products.** Rewards are badges, small moments and nicer screens. PennyPlan is non-custodial and gives no financial promises.
5. **No leaderboards in v1.** People's money is private and comparison hurts.
6. Everything can be switched off in Settings ("Celebrations"), for people who find it silly.

## 8. Rewards: what logging five days does

### 8.1 The week ring
Home shows a ring of 7 dots for the week. **Five or more logged days (counting "nothing spent" days)** completes the **Steady week**: the ring fills, a small celebration shows once, and the weekly email says it ("5 of 7 days, steady week"). The goal is 5 of 7 on purpose: nobody needs to log every day.

### 8.2 Streak with a rest day
- Keep the existing streak (days in a row with an entry or a check-in).
- Add **one rest day per week**: a single missed day does not break it. It is automatic, shown as a half-filled dot, and never needs tapping. Two missed days in a row do break it. The best streak ("longest") is always kept.

### 8.3 Badges (earned once, shown in a "Milestones" screen under Settings or Insights)
| Badge | When |
| --- | --- |
| First note | First entry |
| First receipt | First receipt read |
| Steady week | 5 of 7 days in a week |
| 3, 7, 14, 30, 60, 100, 365 day streak | Streak reaches that |
| Full month | 25+ logged days in a calendar month |
| Budget set | First budget created |
| Kept it in view | Looked at the wrap for a month |
| Back again | Returned and logged after 7+ days away (a welcome, not a lecture) |

Wording is warm and short. No badge is about spending less.

### 8.4 Small moments
- A badge appears as a quiet card on Home and as one line in the WhatsApp reply to that entry ("That is 7 days in a row. 🎉").
- The Monthly Wrap (section 6) is itself the main reward: it is unlocked by logging, and it is more useful the more days there are.
- The reminder text can use the streak when it is real ("Day 6 is waiting. Takes a few seconds"), only on a streak of 3 or more, and never says what is lost.

### 8.5 Not in v1
Levels and points, shared goals with friends, anything tied to ajo groups (decided with the Phase 2 spec), app-icon colours or themes as rewards.

## 9. Data (additive only)

- `habit_checkins`: `userId`, `day` (their local date), `kind` (`NO_SPEND`), `createdAt`. Unique on user and day. Read together with entries to count a logged day.
- `badges_earned`: `userId`, `key`, `earnedAt`. Unique on user and key.
- `monthly_recaps`: `userId`, `period` (`2026-10`), `payload` (JSON of the numbers), `builtAt`, `seenAt`, `dismissedAt`. Unique on user and period.
- Preferences: a `MONTHLY_RECAP` kind next to `DAILY_REMINDER` and `WEEKLY_DIGEST`, plus `celebrations` on/off. No change to existing rows.

## 10. Build order

| Part | What | Notes |
| --- | --- | --- |
| A | Time fix for the digest | **Done 1 Nov 2026** |
| B | Email on by default, unsubscribe link and header, privacy line, "Remind me at" control, default quiet hours | **Built (1 Nov 2026).** Daily reminder and weekly summary default to phone + email (budget alerts phone only); quiet 22:00 to 07:00 for anyone with no saved choice (all three kinds, so the Settings screen shows it as one setting); `reminderTime` on the daily reminder (08:00 to 21:00); every email has "Stop these emails" (a page with one button, signed token, no login) and, when `API_PUBLIC_URL` is set, the one-click unsubscribe header; sign-in page and Privacy Policy say so (policy date now 1 Nov 2026). Unsubscribing removes email from all three kinds. Migration `20261101120000_reminder_minute`. |
| C | New email layout (shared by digest, wrap, reminder), English and Pidgin lines | **Built (1 Nov 2026):** shared layout `email-layout.ts`, the weekly digest as a picture of the week `digest-email.ts` (number, comparison, seven bars, top categories, streak, two buttons, quiet-week version). The wrap reuses it. Streak line is today's plain streak; the rest-day rule arrives with part D. The Pidgin lines are drafts for your review. |
| D | "Nothing spent today" check-in, week ring, rest day, badges, Milestones screen | **Built (1 Nov 2026).** `POST /v1/habits/no-spend`; `GET /v1/habits` now returns `restDays`, per-day `rest` and `checkedIn`, `checkedInToday` and `badges`; 13 milestones (all but "Kept it in view", which arrives with the wrap) are saved once when first reached; Home shows the week ring, the button, a one-time "New milestone" card and a link to `/app/milestones`; the weekly email uses the same streak. Migration `20261101130000_habit_checkins_badges`. Pidgin wording for all of it is still to write (English shows until then). |
| E | Monthly wrap: builder, stored table, Home card, story screens, email, share image | **Built (1 Nov 2026), except the share image and the budget card.** `habits/recap.ts` (pure numbers), `recap.service.ts` (closed months only, built once and kept, needs 5 logged days, "Not now", refresh), `GET /v1/recaps`, `GET /v1/recaps/{period}`, refresh and dismiss; a new notice kind `MONTHLY_RECAP` (1st of the month, 09:00 to 22:00 their time, once a month, phone + email by default, a WhatsApp template `pennyplan_monthly_wrap` that still needs submitting and approval); Home card "Your October wrap is ready", story screens at `/app/wrap/2026-10`, a list of wraps at `/app/wrap`, "Monthly wrap" in Settings > Notifications. Migrations `20261101140000_monthly_recaps` and `20261101140100_notification_type_monthly_recap`. Milestone dates inside a wrap are approximate: a milestone is saved the first time the app looks, not on the day it was reached. |
| F | Streak lines in WhatsApp replies and reminder text | After D |

**Deploy order for B and D:** (1) `pnpm db:deploy` in `penny-plan-backend` against the production database (four additive migrations: one new column, three new tables, one new notification value); (2) deploy the backend; (3) deploy the web app. Code that reads the new column or tables fails until step 1 is done. Optional: set `API_PUBLIC_URL` (the API's own public address) on the backend so Gmail and other mail apps show their own Unsubscribe button. The database specs for these parts were updated but could not be run on the build machine (no test database).

## 11. Tests required

- Digest never due outside 18:00 to 22:00 on Sunday (done).
- Reminder: skipped when an entry or a check-in exists today; sent once per day; never outside the window; works for each channel.
- Email-default: a person with a saved choice keeps it; unsubscribe turns the channel off; nothing sent after unsubscribe.
- Rest day: one missed day keeps the streak, two break it, the longest streak never drops, time zones handled.
- Badges: each earned once, never removed, none depend on how much was spent.
- Wrap: built once for a closed month, not changed by later entries, absent under 5 logged days, never contains another person's data, share image has no amounts by default.
- Email: renders with and without data, plain-text version, Pidgin, no link or amount unescaped.
- Language: every new line exists in English and Pidgin and passes the plain-words checks.

## 12. Decisions needed from the owner

1. **Email reminders on by default** for new and not-yet-set-up people, with unsubscribe? (Recommended: yes. Otherwise most people never receive one.)
2. **Daily email volume cap** and when to move to a paid email plan. (Recommended: stay on free until about 80 people receive a daily email, then pay.)
3. **Default quiet hours 22:00 to 07:00** for alerts? (Recommended: yes.)
4. **"Nothing spent today" counts as a logged day**, and **5 of 7 days** as the Steady week goal? (Recommended: yes to both.)
5. **One automatic rest day a week** for the streak? (Recommended: yes.)
6. **Wrap in the app only after 5 logged days in the month**? (Recommended: 5.)
7. **Sharing image shows no amounts by default**? (Recommended: yes.)
