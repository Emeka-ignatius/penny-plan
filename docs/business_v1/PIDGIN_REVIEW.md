# Business mode: Pidgin lines for a native speaker to review

Nothing here is live in Pidgin until the owner has read it (the owner's rule: no language line goes live unreviewed). Two groups:

1. **The app (web).** The 123 Business mode lines (`lib/messages/business-copy.ts`) have **no Pidgin yet**. Pidgin users see them in English, which is safe. They should be drafted as `draft`, reviewed, then set `reviewed`, the same way as every other screen. Draft them in batches: the Add sheet, the Business home, the Report, Settings, then the notes. Words that must stay the same everywhere: "Business" and "Personal" (the switch), "Capital" (put in), "Taken out", "Net profit". The English "Cash the business should have" must stay an estimate, never a balance, in Pidgin too.
2. **WhatsApp and the monthly email (API).** These **already have Pidgin** (a first pass). They are listed below exactly as the API sends them, so they can be read and corrected in one sitting. Corrections go back as a list and are applied in `penny-plan-backend/src/modules/whatsapp/replies.ts` and `src/modules/notifications/recap-email.ts` (another repo, so a separate task there).

`{x}` is a name, amount or date the app fills in.

## What to look at first

- **Never shaming.** A loss month must read as a plain fact. The two loss lines are "Costs pass sales by {x}" and "costs pass sales by {x}".
- **Never a balance.** "Cash wey {business} suppose get … e no be bank balance" is the cash estimate. It must stay clearly an estimate from what was logged.
- **Profit versus capital.** "(e no be profit)" must be clear: money the owner put in is not earnings.
- **Taken out.** "Wetin you comot for yourself" is the withdrawal. The owner decided it also counts as the person's own income; the line "I don also add am to your own money as income." says so.
- **Short buttons.** WhatsApp allows 20 letters on a button and 24 on a list row, so some lines cannot be longer.

## WhatsApp (replies.ts, Business mode section)

| Where it shows | English | Pidgin now |
| --- | --- | --- |
| Kind: sale | Sale | Sale |
| Kind: cost | Cost | Cost |
| Kind: money put in | Money put in | Money wey you put |
| Kind: taken out | Taken out for you | Wetin you comot for yourself |
| Saved (start of line) | Saved to {business} · {kind} {amount} · {day} | E don enter {business} · {kind} {amount} · {day} |
| Several saved (start) | Saved to {business} · {n} items · {amount} · {day} | E don enter {business} · {n} things · {amount} · {day} |
| Taken out, added to own money | It is also added to your personal money as income. | I don also add am to your own money as income. |
| Check line | Check this: {x} You can fix it in PennyPlan. | Check am: {x} You fit fix am for PennyPlan. |
| Undo (one) | Reply UNDO within 10 minutes to remove it. | Reply UNDO for 10 minutes if you wan comot am. |
| Undo (several) | Reply UNDO within 10 minutes to remove them. | Reply UNDO for 10 minutes if you wan comot dem. |
| Asking where it belongs | Is this {amount} for {business}, or for you? Nothing is saved until you choose. | This {amount} na for {business} abi for you? I never save am until you choose. |
| The two buttons | Business / Personal | Business / Na my own |
| Business mode turned on | Business mode is on for {business} until midnight. Everything you log now goes to the business. Type PERSONAL MODE to stop. | Business mode don on for {business} till midnight. Anything you log now go enter the business. Type PERSONAL MODE to stop am. |
| Business mode turned off | Back to personal. What you log now is your own money. | We don go back to personal. Wetin you log now na your own money. |
| No business yet | Business mode is not on for you yet. Turn it on in the PennyPlan app, then log sales here like "b sold 15000". | Business mode never on for you. On am for the PennyPlan app first, then log sales here like "b sold 15000". |
| Top line while in business mode | 🏪 {business} · business mode | 🏪 {business} · business mode dey on |

### Questions and answers

| Where it shows | English | Pidgin now |
| --- | --- | --- |
| Nothing logged | Nothing logged for this time yet. Log a sale like "b sold 15000". | Nothing never enter for this time. Log sale like "b sold 15000". |
| Profit | Profit {x} ({n}% of sales) | Profit {x} ({n}% of the sales) |
| Loss | Costs were higher than sales by {x} | Costs pass sales by {x} |
| Biggest cost | Biggest cost: {category} {x} | Cost wey big pass: {category} {x} |
| Capital in the summary | Money put in {x} (not profit) | Money wey you put {x} (e no be profit) |
| Taken out in the summary | Taken out for you {x} | Wetin you comot for yourself {x} |
| Capital answer, none yet | You have not logged money put into {business} yet. Log it like "put 50k into the business". | You never log money wey you put inside {business}. Log am like "put 50k into the business". |
| Cash estimate | Cash {business} should have: about {x}. Worked out from what you logged; it is not a bank balance. | Cash wey {business} suppose get: about {x}. Na from wetin you log, e no be bank balance. |
| Capital answer, header | {business} · since you started | {business} · since you start |
| Money put in | Money put in {x} | Money wey you put {x} |
| Earned back, all of it | The profit has earned all of it back. 🎉 | The profit don cover all of am. 🎉 |
| Earned back, so far | Earned back by profit so far: {x} ({n}%) | The profit don cover: {x} ({n}%) |
| Period words (Today, Yesterday, This week, Last week, This month, Last month) | as written | **Same as English** (no Pidgin written yet; tell us the words you would use) |
| Category names (Stock, Packaging, Transport, Rent, Staff, Utilities, Equipment, Marketing, Fees, Other cost) | as written | **Same as English** (no Pidgin written yet) |

### Buttons and the business list

| Where it shows | English | Pidgin now |
| --- | --- | --- |
| Quick buttons | Today's sales / My business / Log a sale | Today's sales / My business / Log sale |
| Menu row | My business: "Sales, costs, profit, and how to log them" | My business: "Sales, costs, profit and how to log am" |
| Business list heading | {business}: what would you like to do? | {business}: wetin you wan do? |
| Log a sale | Type it like "b sold 15000" | Type am like "b sold 15000" |
| Log a cost | Like "b ingredients 8500" or "b gas 3000" | (same words) |
| Put money in | Your own money going into the business | Your own money wey you put inside the business |
| Take money out | Money you take out for yourself | Money wey you comot for yourself |
| Business today | Sales, costs and profit today | Sales, costs and profit for today |
| Business statement | A PDF here and by email | PDF for here and for your email |
| This month | How the business did this month | How the business do this month |
| Money put in | Capital, earned back, cash it should have | Capital, wetin profit don cover, cash |
| Business mode on | Everything you log goes to the business until midnight | Everything you log go business till midnight |
| Business mode off | What you log goes back to your own money | Wetin you log go be your own money again |
| Undo | Undo last entry / Removes your last entry (within 10 mins) | Undo last one / Comot your last entry (for 10 mins) |
| What to type: sale | Type the sale with b in front, like "b sold 15000". Or type BUSINESS MODE and log without the b until midnight. | Type the sale with b for front, like "b sold 15000". Or type BUSINESS MODE, then log without the b till midnight. |
| What to type: cost | Type the cost with b in front, like "b ingredients 8500" or "b gas 3000". | Type the cost with b for front, like "b ingredients 8500" or "b gas 3000". |
| What to type: put in | Type it like "put 50k into the business". It is not counted as profit. | Type am like "put 50k into the business". E no be profit. |
| What to type: take out | Type it like "took 10k from the business". It is also added to your personal money as income. | Type am like "took 10k from the business". I go also add am to your own money as income. |

### The business statement

| Where it shows | English | Pidgin now |
| --- | --- | --- |
| Which statement | Which {business} statement would you like? You can also type "business statement October". | Which {business} statement you want? You fit also type "business statement October". |
| Caption, first line | {business} statement for {period} | {business} statement: {period} |
| Caption, loss | costs were higher than sales by {x} | Costs pass sales by {x} |
| Caption, profit | profit {x} | Profit {x} |
| Emailed too | I also emailed it to {email}. | I don email am give {email} too. |
| Could not attach | I could not attach the file here, but I emailed the {business} statement for {period} to {email}. | I no fit drop the file here, but I don email the {business} statement ({period}) give {email}. |
| Nothing in the period | Nothing is logged for {business} for {period}, so there is no statement to send. | Nothing dey for {business} for {period}, so no statement to send. |

## Added with business onboarding (Dec 13 2026)

| Where it shows | English | Pidgin now |
| --- | --- | --- |
| Business-only person types "personal mode" | Business mode is off. What you type still goes to {business}. For your own money, start with "me", like "me lunch 2000". | Business mode don off. Wetin you type still dey go {business}. For your own money, start with "me", like "me lunch 2000". |

The app's new setup, Settings, tour and Business Activity lines (`onboarding-copy.ts`, `business-copy.ts`, `tour-copy.ts`) have **no Pidgin yet**, so English shows. The first setup screen appears right after the language is picked: draft and review its question and three answers first.

## The monthly email (recap-email.ts)

| Where it shows | English | Pidgin now |
| --- | --- | --- |
| Subject, statements | Your {month} statements are ready | Your {month} statements don ready |
| Subject, business only | Your {month} business statement is ready | Your {month} business statement don ready |
| Subject, wrap and statements | Your {month} wrap and statements are ready | Your {month} wrap and statements don ready |
| Both attached | Your {month} statement and the business statement for {business} are attached as PDFs. They are your own records, not bank statements. | Your {month} statement and the business statement for {business} dey inside dis email as PDF. Na your own record, e no be bank statement. |
| Business only attached | The {month} business statement for {business} is attached as a PDF. It is your own record, not a bank statement. | The {month} business statement for {business} dey inside dis email as PDF. Na your own record, e no be bank statement. |
| The business line | {business} in {month}: sales {x}, costs {x}, profit {x}. | {business} for {month}: sales {x}, costs {x}, profit {x}. |
| The business line, loss | … costs were higher than sales by {x}. | … costs pass sales by {x}. |

## Questions for the reviewer

1. Is "Costs pass sales by {x}" gentle enough, or is there a kinder way to say a loss?
2. Is "Wetin you comot for yourself" clear as "money the owner took out for themselves"?
3. Is "Money wey you put" clear as capital (not profit)? "(e no be profit)" is added in the summary.
4. "Na my own" for the Personal button: right word?
5. What would you say for: Today, Yesterday, This week, Last week, This month, Last month, and the ten cost names? They are English in Pidgin for now.
6. "E don enter {business}" for "Saved to {business}": natural?
