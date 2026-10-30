# Spec: WhatsApp-first (sign up by chat, and "typing…")

Status: drafted 29 Oct 2026. **Decision (30 Oct 2026): sign-up by chat is parked.** A new number is instead welcomed and sent to make a free account on the website, then link its number (built, see section 13). Part A (the typing signal) is built. Parts B to F below stay as the design if sign-up by chat is picked up later.
Related: `SPEC_LANGUAGES.md`, backend `src/modules/whatsapp/CLAUDE.md`, the Privacy Policy and Terms in this folder.

## 1. The idea

Today a person must open the web app, sign in, go to Settings, ask for a code and send `LINK 123456` before WhatsApp works. Many of PennyPlan's people (Ada the trader, who prefers voice and Pidgin) will never get that far.

The idea: **a person messages PennyPlan's WhatsApp number (the landing page button sends "Hi") and an account is made for them in that chat.** They can log money straight away. The web app is optional and can be added later.

Second idea: **show that PennyPlan is working**: the "typing…" dots under their message while a reply is being prepared.

## 2. Verdict

| Idea | Possible? | Cost to build | Main risk |
| --- | --- | --- | --- |
| "Typing…" while replying | Yes. Meta supports it on the same endpoint we already use. | Small. Built. | None. It is cosmetic and can never block a reply. |
| Account made in the chat | Yes. The database already allows a user with only a phone number (`User.email` and `phone` are both optional). | Medium: a short sign-up conversation, a pending-sign-up table, default categories, and updates to the legal pages. | A phone number is a weak identity (numbers get re-issued, SIMs get swapped), and sign-up by message can be abused. Both have simple answers (sections 6 and 7). |
| Using the web app later | Yes, with a "claim" step (section 5). | Medium. | Joining a WhatsApp account to someone who already has a web account. |

It is worth doing: it removes the biggest step between "interested" and "logging", and it fits the people PennyPlan is for.

## 3. What exists today (checked in the code)

- An unknown number gets one line: "link this number first: open PennyPlan, go to Settings, then WhatsApp" (`replies.notLinked`). Nothing is stored for them.
- `WhatsAppLink` ties one number to one user, set up by the one-time code.
- A person must have the `WHATSAPP` consent before anything is logged (`hasConsent`).
- AI reading (photos, voice) needs the separate `AI_PROCESSING` consent, which today is given in the app.
- Replies in the 24 hours after the person writes are free; no template is needed for anything in this spec.
- The user table allows no email, no sign-in identity (`authUserId` empty), language `EN` or `PCM`, timezone default Lagos.

## 4. The sign-up conversation (Part B)

Start: a number that is not linked sends anything (usually "Hi"). Not a command, not a `LINK` code.

```
PennyPlan:  Welcome to PennyPlan 👋 I help you write down where your money goes, right here in WhatsApp.
            Already have a PennyPlan account? Send LINK and the code from Settings.
            New? Reply YES to start. By replying YES you agree to our Terms and Privacy Policy
            (pennyplan.com.ng/terms, pennyplan.com.ng/privacy) and confirm you are 18 or older.
Person:     YES
PennyPlan:  Great. What should I call you?
Person:     Ada
PennyPlan:  Nice to meet you, Ada. Tell me what you spent, like "bus 300", and I will keep it.
            Reply PIDGIN if you want me to speak Pidgin.
```

Rules:

1. **One question at a time**, at most three (yes, name, then done). Language is switched by a word (`PIDGIN`, `ENGLISH`) at any time, never asked as a question.
2. **Nothing is created before YES.** Before that, only a pending sign-up row exists (section 8).
3. **Creating the account** makes: the user (phone, name, language, timezone Lagos), a verified `WhatsAppLink`, the default categories and a "Cash" account (the same defaults the web setup gives), and consent rows for the Terms and `WHATSAPP`. It does **not** give `AI_PROCESSING`.
4. **AI consent is asked in context.** The first time someone sends a photo, PDF or voice note: "To read this I need your OK to use AI on it. Reply YES to allow, NO to skip." Typed entries need no AI consent (they are read by our own rules first).
5. **Other things are asked later and only when useful**: how income arrives, bank names. Never as a form in chat.
6. A person who says something else instead of YES gets the welcome again, once; a second miss says "Whenever you are ready, reply YES" and then stays quiet (no nagging, no repeated messages).
7. **STOP** on a WhatsApp-made account still unlinks and withdraws WhatsApp consent, as today. Because that account then has no other way in, STOP asks first: "Stopping removes WhatsApp. You have no other sign-in yet, so you could lose access to your diary. Reply DELETE to remove your account and data, or KEEP." (decision 4).

## 5. Getting into the web app later: "claim" (Part C)

A WhatsApp-made person has no email or sign-in. When they want the app (charts, budgets, exports):

1. They send **APP** (or tap the button in the welcome message).
2. PennyPlan replies with a one-time link, valid 15 minutes: `pennyplan.com.ng/claim?code=…`.
3. The page asks them to sign in with Google, a passkey or an email link (the normal sign-in).
4. On first sign-in with that code, the new sign-in identity is **attached to the existing WhatsApp-made user** (`authUserId`, email, name image). No second account is made.

Edge cases:

- **The sign-in already belongs to a PennyPlan account** (they signed up on the web before): do not merge silently. v1 refuses with a plain message ("This email already has a PennyPlan account. Open it and link WhatsApp in Settings; your WhatsApp diary stays as it is until you do") and keeps the WhatsApp account. A proper merge (move entries across) is a later slice (decision 2).
- **Code reused or expired:** the page says so and tells them to send APP again.
- The claim code is single-use, tied to the WhatsApp user, and never shown anywhere except that chat.

## 6. Risks and how each is handled

| Risk | Answer |
| --- | --- |
| A phone number is re-issued to a stranger, who then reaches the old owner's diary by messaging | The person can send DELETE any time. A WhatsApp-only account that has had no message for 12 months is deleted after a warning message (while the 24-hour window allows) or quietly if none can be sent. Claiming the account with a real sign-in is the strong fix, and the welcome message offers it. |
| Spam or scripted sign-ups | One account per number (already unique). A cap on new accounts per hour for the whole app, and per number per day. Replies stop after two unanswered nudges. Past the cap the number gets no reply. |
| Cost | Every reply is inside the free 24-hour window. Typed entries use our own rules (free). AI reading needs the person's YES and the per-person daily limits. |
| Meta's rules | The person messages first and we only reply. No template is used. A clear STOP exists. Business name and display name match the registered business. |
| Wrong person's data (typing a stranger's number as "my number") | Not possible: the number is the one that messages us, taken from Meta's signed webhook. |
| Children | YES means "I am 18 or older". The Terms already say so. |

## 7. The law and the legal pages (Part D)

Both pages need a short update before this ships:

- **Privacy Policy:** "WhatsApp, if you use it" must say a WhatsApp-only account can be opened by messaging us, what is kept for it (number, name, entries), that agreeing is done by replying YES, and how to delete everything (DELETE in the chat, or Settings).
- **Terms:** section 3 ("Your account") assumes an email or phone sign-in. Add that an account can be opened on WhatsApp and that the WhatsApp number is how it is kept secure, so keep the phone safe.
- **Consent records:** the YES is stored with the time, the message ID and the Terms version, like any other consent.
- **Right to delete and to a copy:** DELETE in the chat deletes the account (after one confirmation). A copy of the data is given by the web app after claiming (decision 5 offers a zipped export over WhatsApp later).

## 8. Data (additive only)

New table `whatsapp_signups`: `phone` (unique), `step` (`ASKED_YES`, `ASKED_NAME`), `language`, `nudges` (how many reminders we have sent), `createdAt`, `expiresAt` (24 hours). Rows are deleted when the account is made or they expire. No change to existing tables except a new claim-code column set on `WhatsAppLink` (nullable, unique, with expiry) so the claim page can find the user.

Account made by chat: `User.email` null, `User.authUserId` null, `User.phone` set, a verified `WhatsAppLink`.

## 9. Decisions needed from the owner

1. **Agreeing by replying YES.** Is YES (with the links to the Terms and Privacy Policy in the same message, plus the 18+ line) an acceptable way to agree? (Recommended: yes. It is the common click-wrap equivalent in chat.)
2. **If the claimed sign-in already has an account:** refuse in v1 and merge later (recommended), or build the merge now?
3. **Ask for a name?** (Recommended: yes, one word is enough, used in replies and reminders.)
4. **STOP for a WhatsApp-only account:** warn and offer DELETE or KEEP (recommended), or just stop?
5. **A copy of their data over WhatsApp** (a file sent in the chat) for people who never claim: now, or later?
6. **Daily limit on new sign-ups for the whole app** (recommended start: 200 a day, adjustable by an environment setting).

## 10. Build order

| Part | What | Status |
| --- | --- | --- |
| A | "Typing…" under the person's message while we reply (also marks the message read). | **Built (29 Oct 2026).** |
| B | The sign-up conversation and the account it creates, pending-sign-up table, defaults, consent rows, abuse caps. | Waits for section 9 |
| C | APP command and the claim page. | Waits for B |
| D | Legal page updates, the landing button text, English and Pidgin lines for every new message (reviewed through the normal language process). | With B |
| E | DELETE and the STOP warning in chat. | With B |
| F | Inactive-account clean-up after 12 months. | After launch |

## 11. Typing signal: how it works (Part A)

- On each message from a **linked** person we send one request to the same Messages endpoint with `status: "read"`, the message ID and `typing_indicator: { type: "text" }`. WhatsApp shows "typing…" under their message and marks it read.
- WhatsApp clears it when our reply arrives, or after about 25 seconds if none does. A receipt reading takes about 3 to 8 seconds, so the dots stay for the whole wait.
- It is started before the reply is prepared, **never waited on** for the answer, and any failure is only a debug log line. A refused signal changes nothing for the person.
- Not shown to unknown numbers until Part B, and not sent for messages we already handled (Meta's repeats).
- Side effect, by design: the person's message turns blue (read) as soon as we pick it up.
- To check live after deploying: send a receipt photo to the number and watch for the dots. If Meta changes the field name the log shows "Typing signal not shown" at debug level and replies are unaffected.

## 12. Tests required

- Part A: shown for linked people, not for unknown numbers, a refusal never blocks the reply, the request body is exactly as Meta expects. (Done.)
- Part B: YES creates exactly one account (twice in a row, or two messages at once, still one); no account without YES; each step restarts cleanly after expiry; caps stop a flood; nothing is created for a number that is already linked.
- Part C: a claim code works once, expires, never attaches to a sign-in that already has an account, and never exposes another person's diary.
- Part E: DELETE needs a confirmation, removes entries, links and consents, and sends one last message.
- Language: every new message exists in English and Pidgin and passes the plain-words checks.

## 13. What was built instead (30 Oct 2026): welcome and send to the website

A number nobody has linked (a new person, or someone who unlinked) gets one friendly message for any first words ("Hi", "hello", "bus 300", a photo): what PennyPlan does in one line, the website sign-in address (about a minute), then "tap Set it up on your Home screen" (the Home card opens WhatsApp with the code ready), and the way back for people who already have an account (Settings, then WhatsApp, then Link my number).

- Nothing is saved, read or sent to AI for that number, and no account is made.
- Sent at most once a minute per number, so Meta's resends and a quick second "hello" do not get two copies.
- English only, because we do not know their language yet. Once linked, replies follow their app language.
- Customer-experience checks to make after deploying: send "Hi" from a number that is not linked, follow the steps on a phone, and count the taps. If people drop between the website and the link step, the next fix is a sign-in link that opens straight on the WhatsApp setup screen after setup finishes.
