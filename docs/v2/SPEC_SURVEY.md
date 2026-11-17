# SPEC: Help shape PennyPlan (the founder survey)

Status: slice 1 built (17 Nov 2026): storage in the API, the seven-question flow (phone and wide screen), the Home card. Tap to talk on question 6 built 17 Nov 2026. Not built: the WhatsApp nudge, the admin view of results, sign-up source tracking (`?ref=`).

## Why on our own system, not Google Forms
- People answer inside the app they are already signed in to: no second login, no copying a phone number.
- Answers belong to a person (`userId`), so "which kind of user said this?" can be answered (heavy WhatsApp users vs app-only users); a form only gives anonymous rows.
- It matches the rest of the product (dark screens, Penny, skip any question) and works from a Home card or a WhatsApp link.
- Nothing leaves our database. The text is never sent to an AI model.
- Kept separate from the language-help survey (`SPEC_LANGUAGES.md`, section 7), which is a button in Settings and never a pop-up. This one is a Home card the person taps, so nobody gets two pop-ups.

## The questions (as designed)
1. How do you mostly log your spending? WhatsApp text / Voice note / Receipt or alert / In the app / I haven't logged anything yet.
2. How easy is it to log a spend? A face for each score, 1 (very hard) to 5 (very easy).
3. Which ones do you use most? (any of ten features.)
4. How has Penny on WhatsApp worked for you? Works great / Sometimes misunderstands me / Haven't tried it yet. If "misunderstands": what happened (Wrong amount, Wrong category, Joined my items into one, Saved a debt as a spend, Slow or no reply) and an optional note.
5. Has PennyPlan helped you see where your money goes? Yes, a lot / A little / Not yet.
6. If you could add one thing, what would it be? Free text, with tap-to-add sparks.
7. How would you feel if you could no longer use PennyPlan? Very / Somewhat / Not disappointed (the "very disappointed" share is the product-market-fit signal).

Left out of the first design on purpose: "How did you hear about PennyPlan?" (the sign-up source link tells us better, without asking), "What confused or annoyed you?" (question 4's follow-up and question 6 cover it), and the phone-number request (the thank-you screen offers a WhatsApp chat with the founder instead, started only by the person).

## Rules
- Every question is skippable; answers are saved as the person goes (leaving halfway counts), and kept on the phone until the API has them.
- One row per person per survey (`survey_responses`, unique on `userId + survey`). A new survey gets a new id (`CURRENT_SURVEY` in the API's `survey.ts`), so everyone can be asked again.
- Offered once someone has used the app (five entries on the phone), never again after answering; "Not now" hides the card for a week.
- It never changes the account, and says so.
- The founder's WhatsApp link is shown only when `NEXT_PUBLIC_FOUNDER_WHATSAPP` is set, and is only a link: PennyPlan never messages first.

## API
`GET /v1/survey` (my answers and status: none, started, done) and `PUT /v1/survey` (`{ answers, done? }`, added on top of what is saved; safe to repeat). Strict validation: only the listed choices, text capped at 500 and 1000 characters.

## Web
Route `/app/survey` (full screen, no app navigation), `app/app/survey/_components` (flow, questions, screens, art), `_lib/flow.ts` (the rules, tested without a browser), wording in `lib/messages/survey-copy.ts` (English only until a native speaker has written the Pidgin).

## For people with no account (added 17 Nov 2026)
The survey is not limited to people who have signed in: that would lose the people we most want to reach, and a sign-up wall before answering costs completions.
- **Two doors, one set of screens.** Signed in: `/app/survey` (and the Home card), answers tied to the account. Not signed in: `/survey` (public). Someone who opens `/survey` while signed in is sent to `/app/survey`, so one person does not answer twice by accident. `?ref=tiktok` (or ig, fb) on the link is kept as the answer's source.
- **One extra step for visitors,** after question 7: "Where can we thank you?" A name and an email, both optional ("Skip" still saves the answers). It only promises what we do: follow-up on the answers and a note when something asked for ships; never sold or shared.
- **The end is the sign-up invitation:** "Want to log your first expense? Create your free account." The button goes to `/sign-in?next=/app?sheet=add&email=...` (the email they left is filled in), so after signing in the Add sheet opens. First-time people pass through setup first. The WhatsApp chat with the founder stays as a second door.
- **API:** `POST /v1/public/survey` (no sign-in). The first save returns a random `guestId`; the browser sends it back so later saves add to the same row. Nothing can be read back, so nobody can see another person's answers. Table `survey_guests`, deliberately not linked to `users`.
- **Abuse limits (kept in the database, because the API runs as many short-lived instances):** at most 20 new rows per address per hour (the address is stored only as a one-way hash), 600 per hour for the whole site, 120 saves per row; a hidden box that only bots fill in; strict validation of every field.
- **Personal data:** name and email are personal data held outside an account. Deleting an account removes the guest rows with the same email, and the data export lists them (`surveys`). The privacy notice should mention it.
- **Two rows for one person** is possible (a visitor answers, later signs up, and answers inside the app). The admin view should join them by email.
- Drafts are kept apart in the browser (`pp-survey-draft-guest` and `pp-survey-draft`) so a visitor's answers never slide into an account.

## Next
1. Admin view (aggregate counts, the free-text answers, sign-ups by source): see the admin dashboard task.
2. Sign-up source: keep `?ref=` from the landing page through sign-up onto the new person's record.
3. The occasional "Got 3 minutes?" line in a WhatsApp reply (only to people who messaged us first).

## Tap to talk (question 6)
A round microphone under the wish box. It uses the browser's own speech-to-text (`SpeechRecognition`, language en-NG), so the words appear in the box and can be edited, PennyPlan only ever receives the words, and it costs nothing to run. A browser without it shows no button and the help line says to type.
- **Why not our own transcription:** it would need the AI consent and daily limits the AI module requires (`ai/CLAUDE.md`), which a visitor with no account cannot have, and it would be a cost and abuse door on a public page. The browser feature avoids all of that.
- **Behaviour:** one sentence per tap (it stops at a pause; tap again to add more), stops by itself after 45 seconds, lets go of the microphone when the person moves on, never overwrites what was typed (it adds after it).
- **Honest limits:** Chrome and Edge on Android and Chrome on desktop send the audio to the browser maker's speech service, and it needs a connection; Firefox desktop has none. Accuracy for Pidgin is untested. The screen says "Your phone turns your voice into words. PennyPlan only gets the words, never a recording."
- **Later, if accuracy matters:** a server-side option for signed-in people who have agreed to AI processing, using the existing voice transcription and its limits.
