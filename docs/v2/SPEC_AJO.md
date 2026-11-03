# Spec: Ajo / esusu group tracking (record-keeping only)

Status: drafted 3 Nov 2026. Decisions in section 11 marked "answered" were given by the owner on 3 Nov 2026; the rest are proposed and need a yes/no.
Related: PRD F12 and C4, `SPEC_ENGAGEMENT.md` (8.5: nothing in rewards is tied to ajo), backend `src/modules/groups/CLAUDE.md` (to be created, STRICT), `DESIGN.md`.

## 1. What this is

A notebook for ajo organisers (persona: Mama Bisi, 10-30 members, cash and transfers) and a simple view for people who contribute to an ajo. PennyPlan records who has paid, who is due, and when the next payout is. **PennyPlan never collects, holds, moves or pays out money.** The UI says so on the group screen and on first creation, in plain words (copy lives in `lib/messages/copy.ts`).

## 2. Non-custodial rules (hard)

- No payment buttons, no "pay now", no wallet, no balance held for anyone. "Paid" only means "the organiser or the member says the money was handed over outside the app".
- Never show a pot as "held" or "saved". Say "collected so far" (what has been recorded), and "due to receive" for the payout.
- No interest, penalties, loans, or "advance payout" features.
- A task that would change any of this stops and goes to PRD review.

## 3. Words

| Term | Meaning |
| --- | --- |
| Group | One ajo: name, contribution amount, frequency, start date, payout order |
| Member | A person in a group. Either a **name-only member** (a record the organiser keeps) or a **linked member** (also a PennyPlan user) |
| Round | One payout cycle: every member contributes once for that round and one member receives |
| Contribution | A record that a member paid the agreed amount for a round |
| Organiser | The user who created the group |

## 4. Members (answered: both)

- **Name-only** members: name, optional phone. Created by the organiser. They never see anything and receive nothing from PennyPlan unless the organiser sends a reminder by sharing a message through their own WhatsApp/SMS (a "Copy reminder" / share sheet button; PennyPlan sends no message to a name-only member in v1).
- **Linked** members: a name-only member can be linked to a PennyPlan user by a one-time invite link the organiser shares. The invited person sees the group, their own turn and their own contributions, and can mark **their own** contributions as paid (organiser still confirms, see 5.3). They see other members' names and paid/unpaid for the round, not their phone numbers.
- Linking is explicit and revocable by either side. Leaving a group hides it for that person; the organiser's record of past contributions stays (it is the organiser's notebook).
- Phone numbers are personal data: stored only on the organiser's side, never shown to other members, removed with the group or on request (NDPA; fits export/deletion in F15).

## 5. Behaviour

### 5.1 Create a group
Organiser enters: name, contribution amount (naira, stored as integer kobo), frequency (`DAILY`, `WEEKLY`, `BIWEEKLY`, `MONTHLY`), start date, members, payout order (drag to reorder, or "shuffle"; once a round has started the order of past rounds is fixed). Number of rounds = number of members.

### 5.2 Rounds and due dates
Round *n* has a due date computed from the start date and frequency, in the organiser's time zone. The member at position *n* in the payout order is the recipient of round *n*. A member can be added or removed only between rounds; the order for future rounds is then editable.

### 5.3 Marking contributions
- Organiser can mark any member's contribution paid, with the date and an optional note. One tap, undo for a few seconds, no "are you sure".
- A linked member can mark their own as "I paid"; it shows as **waiting for the organiser** until the organiser confirms. Only a confirmed contribution counts as paid.
- Partial amounts: v1 records paid / not paid only. A short-paid member is noted in the note field. (Decision 3.)
- Offline: marking works offline through the outbox with client UUIDs, like entries.

### 5.4 Payout
For each round the screen shows: recipient, amount due to them (contribution x paid members, shown as "due to receive"), and a button for the organiser "Mark payout given" (a record, with date). Nothing is sent anywhere.

### 5.5 Reminders
- Organiser gets a reminder the day before a due date and on the day if anyone is unpaid, using the existing notification run (queue only, quiet hours respected, one new type `GROUP_DUE`).
- Linked members get "Your ajo contribution is due tomorrow" on their own channels and preferences.
- Name-only members: a ready-to-send message the organiser shares themselves (Copy / Share). No sending on their behalf in v1.

### 5.6 Ledger link (answered: yes, optional per group)
A linked member (and the organiser, for groups they also contribute to) can switch on "Add my contributions to my diary" per group. When their contribution is confirmed paid, the app offers to log an expense for the contribution amount on their `AJO` account in the category "Ajo / contributions", pre-filled; the person confirms (never silently created). Receiving a payout offers an income entry the same way. The link is by entry id on the contribution; deleting the entry does not delete the contribution.

## 6. Data (additive only)

New tables, all user-scoped through the organiser or the linked user. Money is integer kobo.

| Table | Key columns |
| --- | --- |
| `groups` | id, organiserId, name, amountKobo, currency, frequency, startDate, timeZone, status (`ACTIVE`, `DONE`, `ARCHIVED`), ledgerLinkEnabled? (per linked user lives on the member), createdAt |
| `group_members` | id, groupId, displayName, phone?, userId? (linked), position (payout order), joinedAt, leftAt?, ledgerLink bool |
| `group_invites` | id, groupId, memberId, tokenHash, expiresAt, usedAt? |
| `group_contributions` | id (client UUID), groupId, round, memberId, status (`PAID_REPORTED`, `PAID_CONFIRMED`), paidOn, note?, entryId?, confirmedAt?, createdBy |
| `group_payouts` | id, groupId, round, memberId, givenOn, note?, entryId? |

Unique: (`groupId`, `round`, `memberId`) on contributions and (`groupId`, `round`) on payouts. No column ever holds a card, bank account or wallet number.

## 7. API (module `groups`, STRICT)

All under `/v1/groups`; schemas in the module and published in `openapi.json`.
- `POST /groups`, `GET /groups`, `GET /groups/:id`, `PATCH /groups/:id`, archive.
- `POST/PATCH/DELETE /groups/:id/members`, `PUT /groups/:id/order`.
- `POST /groups/:id/invites` and `POST /groups/join` (token).
- `PUT /groups/:id/rounds/:n/contributions/:memberId` (idempotent upsert), `POST .../confirm`, `DELETE` (undo).
- `PUT /groups/:id/rounds/:n/payout`.
- `GET /groups/:id/schedule`: all rounds, due dates, recipient, paid counts.

Authorisation (guards, not controllers): organiser can do everything in their group; a linked member can read the group (without phones), create/undo only their own `PAID_REPORTED`, and nothing else. A user with no relation gets 404, not 403, so group ids cannot be probed.

## 8. Screens (web, separate task after the API ships)

`/app/groups` (list + empty state), `/app/groups/new` (sheet on mobile), `/app/groups/[id]` (current round with a member checklist, next payout, "history" tab, "schedule" tab). Large touch targets, one-tap mark, calm offline state. The note "PennyPlan only keeps the record. Money stays between you and your members." sits at the top of the group screen.

## 9. Premium

Per PRD F14, group features are Premium. Proposed: free users may run **one group of up to 10 members**; more groups or members need Premium. Billing is not built yet, so the gate is a plan check behind a flag that defaults to open. (Decision 5.)

## 10. Tests that must exist

- No endpoint, field or copy implies money is held or moved (copy test bans "pay now", "wallet", "balance", "saved" in group strings).
- A user outside a group gets 404 for every route; a linked member cannot see other members' phones; a linked member cannot confirm their own contribution or edit others.
- Contribution upsert is idempotent; double-confirm does nothing new.
- Round/due-date calculation: all four frequencies, month ends, time zone, member removed between rounds.
- Ledger link creates an entry only after the person confirms, and never twice.
- Invite token: single use, expires, stored hashed.
- Export and account deletion include / remove group data correctly (organiser's groups, linked memberships).

## 11. Decisions

| # | Decision | State |
| --- | --- | --- |
| 1 | Members can be name-only, linked, or both | **Answered: both** |
| 2 | Contribution can optionally create a diary entry on the AJO account | **Answered: yes, optional per group, with confirmation** |
| 3 | v1 records paid / not paid only, no partial amounts | Proposed |
| 4 | Name-only members get no messages from PennyPlan; organiser shares a ready-made text | Proposed |
| 5 | Free: 1 group up to 10 members; more is Premium (flag open until billing exists) | Proposed |
| 6 | Linked-member "I paid" needs the organiser to confirm | Proposed |

## 12. Build order

1. **API repo:** `groups/CLAUDE.md` (STRICT), Prisma models + additive migration, module with guards and the tests in section 10, notification type `GROUP_DUE`, regenerate `openapi.json`.
2. **Web repo (separate task):** `pnpm api:generate`, `lib/queries/groups.ts`, copy in `lib/messages`, screens under `app/app/groups/`.
3. Premium gate once billing lands.
