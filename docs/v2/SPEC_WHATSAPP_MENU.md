# SPEC_WHATSAPP_MENU.md: greeting and quick-action menu on WhatsApp

Repo: `pennyplan-api` (WhatsApp Cloud API)
Status: draft v1

## Goal
A registered, linked user sends "hi" (or similar) and gets a warm greeting, a quick snapshot, and a tappable menu of what they can do. No guessing what to type.

## Triggers
These words open the menu, case-insensitive, alone or with punctuation or emoji:
- hi, hello, hey, good morning/afternoon/evening, how far, howfa, menu, help, start, options, ?

Also show the menu:
- after 2 failed parses in a row ("I could not find an amount" twice), and
- when the user taps [Menu] on any reply.

Never show the menu on a message that contains an amount. "hi rice 4500" is a log, not a greeting.

## Unlinked numbers
These keep the existing welcome message with [Create free account]. The menu is for linked users only.

## Message 1: greeting and snapshot (text)
Use the time of day in Lagos and the user's first name and language:

> Good evening, Ada 👋
> Safe to spend today: **₦3,200**
> Spent today: ₦1,800 · Debts left: ₦65,500

Rules:
- Show only lines that have data. No budget set → "Set a budget in the app to see what's safe to spend."
- Skip the debts line if there are none.

## Message 2: interactive list
Send an interactive list message. WhatsApp's limits are 10 rows max, button text ≤ 20 characters, row title ≤ 24 characters, and description ≤ 72 characters.

Body: "What would you like to do?" Button: **"Open menu"**

**Section: Log**
| id | Title | Description |
| --- | --- | --- |
| `log_spend` | Log a spend | Type it like "rice 4500" or send a voice note |
| `log_income` | Log money in | Like "received 20k from Ada" |
| `log_receipt` | Send a receipt | Snap a receipt or a bank alert screenshot |
| `undo_last` | Undo last entry | Removes your last entry (within 10 mins) |

**Section: See**
| id | Title | Description |
| --- | --- | --- |
| `today` | Today's spending | What you spent today, by category |
| `week` | This week | Your week so far vs your budget |
| `safe` | Safe to spend | Your number for today |
| `budgets` | My budgets | What's left in each budget |
| `debts` | My debts | Who you owe, paid and left |

**Section: More**
| id | Title | Description |
| --- | --- | --- |
| `ask_penny` | Ask Penny | Ask anything about your money |

## What each row does
- `log_spend` → "Go ahead 👇 Type it like *rice 4500* or *bus 300 yesterday*, or send a voice note." Then set the pending state to `awaiting_log`.
- `log_income` → the same prompt with "received 20k from Ada".
- `log_receipt` → "Send a photo of your receipt or bank alert 📸".
- `undo_last` → runs the existing UNDO. Outside 10 minutes: "That one is older than 10 minutes. You can remove it in the app."
- `today`, `week`, `safe`, `budgets`, `debts` → reuse the existing TODAY / THIS WEEK / SAFE commands and the debt summary (Case 4 of BUG_VOICE_MULTI_ITEM.md).
- `ask_penny` → "Ask me anything, like *how much did I spend on food this month?*" Then set the pending state to `awaiting_question`.

## Quick buttons after every reply
Add up to 3 reply buttons (titles ≤ 20 characters) to confirmations so the next step is one tap:
- After a saved spend: **[Undo] [Today] [Menu]**
- After a summary: **[Log a spend] [Menu]**
- After a debt saved: **[My debts] [Menu]**

Keep the plain text fallback too: "Reply UNDO within 10 minutes to remove it."

## Copy and language
- Use the user's chosen language (en and pcm now; ha, ig, yo when ready). Add all strings to the i18n files.
- Pidgin greeting example: "How far, Ada 👋 Wetin you fit spend today: ₦3,200".
- Use emoji lightly: one in the greeting, none in the rows.

## Guardrails
- Replies only; never message first. This stays inside the 24-hour window the user opened, so no templates are needed.
- Rate limit: send the full menu at most once every 2 minutes per user. Repeated "hi"s get a short reply: "I'm here 👋 Tap Open menu above or just send what you spent."
- Snapshot numbers come from the same service as the app, so they never disagree.

## Acceptance tests
1. A linked user sends "hi" and gets the greeting, the snapshot (only lines with data) and the list menu.
2. An unlinked number sends "hi" and gets the existing welcome with [Create free account], not the menu.
3. "hi rice 4500" logs ₦4,500 and does not show the menu.
4. Tapping "My debts" returns the debt summary. Tapping "Undo last entry" undoes, or explains the 10-minute limit.
5. Tapping "Log a spend", then sending "bus 300", logs Transport ₦300.
6. Two failed parses in a row show the menu automatically.
7. Every saved-spend reply has [Undo] [Today] [Menu] buttons.
8. Sending "hi" 3 times within 2 minutes sends the full menu once and short replies after that.
9. A Pidgin-language user gets the Pidgin greeting and menu.
