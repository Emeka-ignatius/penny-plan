/**
 * GENERATED FILE - DO NOT EDIT.
 * Source: the pennyplan-api OpenAPI spec. Regenerate with `pnpm api:generate`.
 */
export interface paths {
    "/v1/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get my profile
         * @description Returns the signed-in user. The first time a person signs in, their account is created (or linked to their existing PennyPlan v1 account when the verified email matches).
         */
        get: operations["UsersController_me"];
        put?: never;
        post?: never;
        /**
         * Delete my account and all my data
         * @description Permanent. Removes everything you logged, your settings and your history, all at once or not at all. You must send `{ "confirmation": "DELETE MY ACCOUNT" }`.
         */
        delete: operations["PrivacyController_deleteMe"];
        options?: never;
        head?: never;
        /**
         * Update my profile
         * @description Only name, bankNames, toursSeen, language, incomePattern, useFor, onboarded and timezone can be changed. Any other field (role, email, id, onboardedAt) is rejected.
         */
        patch: operations["UsersController_update"];
        trace?: never;
    };
    "/v1/entries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List my entries
         * @description Newest first. Deleted entries are never listed. Use `nextCursor` from the response as `?cursor=` for the next page.
         */
        get: operations["EntriesController_list"];
        put?: never;
        /**
         * Add an entry
         * @description You choose the `id` (a UUID). If the same id is sent again, for example after a dropped connection, you get the stored entry back (200) and nothing is duplicated. Money is whole kobo.
         */
        post: operations["EntriesController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/entries/changes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * What changed in my entries
         * @description Entries added, edited or deleted at or after `since` (all of them without it), oldest change first. Deleted entries ARE included, with `deletedAt` set, so a device can remove them. Use this to catch a device up; use the list to browse by date.
         */
        get: operations["EntriesController_changes"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/entries/sync": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sync offline entries
         * @description Send entries saved offline, oldest first (up to 200). Each is handled independently; one bad entry does not block the rest. Last write wins by `clientUpdatedAt`. A result of `stale` means the server already had a newer edit. Safe to retry: results are idempotent.
         */
        post: operations["EntriesController_sync"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/entries/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get one entry */
        get: operations["EntriesController_get"];
        put?: never;
        post?: never;
        /**
         * Delete an entry
         * @description A soft delete. Safe to repeat.
         */
        delete: operations["EntriesController_remove"];
        options?: never;
        head?: never;
        /**
         * Change an entry
         * @description Only the fields you send are changed.
         */
        patch: operations["EntriesController_update"];
        trace?: never;
    };
    "/v1/accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List my money accounts
         * @description Banks, wallets, cash and ajo. These are labels you keep, not bank links.
         */
        get: operations["AccountsController_list"];
        put?: never;
        /** Add a money account */
        post: operations["AccountsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/accounts/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Archive a money account
         * @description It disappears from the list but past entries keep it. Safe to repeat.
         */
        delete: operations["AccountsController_archive"];
        options?: never;
        head?: never;
        /** Change a money account */
        patch: operations["AccountsController_update"];
        trace?: never;
    };
    "/v1/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List categories
         * @description The built-in categories (airtime, transport, food, ajo...) plus your own. Built-ins have `isDefault: true`.
         */
        get: operations["CategoriesController_list"];
        put?: never;
        /** Add my own category */
        post: operations["CategoriesController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/categories/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Archive one of my categories
         * @description Past entries keep it. Built-in categories cannot be archived.
         */
        delete: operations["CategoriesController_archive"];
        options?: never;
        head?: never;
        /**
         * Rename one of my categories
         * @description Built-in categories cannot be changed.
         */
        patch: operations["CategoriesController_update"];
        trace?: never;
    };
    "/v1/debts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My debts
         * @description Every debt that is not deleted, with its "borrowed more" rows and the totals worked out from the entries that repay it. A repayment is an ordinary entry that carries the debt’s id. Used to fill a new device; the app otherwise works from its own copy.
         */
        get: operations["DebtsController_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/debts/sync": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sync offline debt changes
         * @description Send debts and "borrowed more" rows saved offline, oldest first (up to 200). Each is handled on its own; one bad item does not block the rest. Last write wins by `clientUpdatedAt`. A result of `stale` means the server already had a newer edit. Safe to retry. Nothing the person really did is refused: an overpayment, a second debt with the same name, or a repayment for a debt that was deleted are all kept.
         */
        post: operations["DebtsController_sync"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/business": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My business
         * @description 404 when Business mode was never turned on. A paused business is returned with `paused: true`.
         */
        get: operations["BusinessController_get"];
        put?: never;
        /**
         * Turn on Business mode
         * @description Creates the person’s one business. Their entries stay personal unless they are logged as business entries.
         */
        post: operations["BusinessController_create"];
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Change my business
         * @description Rename it, change its start date or opening cash, or turn Business mode off (`paused: true`) and on again. Turning it off keeps every entry.
         */
        patch: operations["BusinessController_update"];
        trace?: never;
    };
    "/v1/business/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * How the business is doing
         * @description Sales, costs (by category), gross and net profit, margin, capital in and withdrawals for the days asked, with a row for every day; and, for all time, the cash the business should have (an estimate from what was logged) and how much of the capital has been earned back. Days are the person’s own, in their time zone. Nothing is stored: it is worked out from the entries each time.
         */
        get: operations["BusinessController_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/business/entries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My business entries
         * @description Newest first, a page at a time. Every day when no period or range is asked.
         */
        get: operations["BusinessController_entries"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/assistant/ask": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Ask Penny a question about your own numbers
         * @description Needs the person to have agreed to `AI_PROCESSING`. The assistant is given your question (names, phone numbers and account numbers removed) and a few query tools; the figures come from your own entries through those tools, never from the model. There is a daily limit per person. Errors carry a `details.reason`: `CONSENT_REQUIRED`, `QUOTA_REACHED`, `AI_NOT_CONFIGURED` or `AI_UNAVAILABLE`.
         */
        post: operations["AssistantController_ask"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/budgets/safe-to-spend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * How much is safe to spend today
         * @description Works with irregular income: no monthly salary needed. Uses your overall weekly budget (or monthly, if that is all you set). With no budget it estimates from the money you logged coming in over the last 4 weeks and says so in `basis`. The `message` is written to be shown as is, and never shames.
         */
        get: operations["BudgetsController_safeToSpend"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/budgets/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * How the last few weeks or months went against the limit you had
         * @description Finished periods only, oldest first. Each is compared with the limit in effect when it ended, so an edit never rewrites the past. A period before you had a budget comes back with no limit and is not counted. `exact: false` means the limit predates our records of changes. Overall by default, or one category (with its sub-categories). `unspentKobo` is a record of what was left under the limit, not a balance: PennyPlan holds no money.
         */
        get: operations["BudgetsController_history"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/budgets/activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * How many entries sit behind each budget
         * @description This week or month, one item per budget. A category budget counts its sub-categories. Worked out in one pass, so it is cheap to call alongside the list.
         */
        get: operations["BudgetsController_activity"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/budgets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My budgets and how much of each is used
         * @description Budgets repeat every week or month. A category budget includes its sub-categories.
         */
        get: operations["BudgetsController_list"];
        put?: never;
        /**
         * Set a budget
         * @description For all spending, or for one category. One per category and period.
         */
        post: operations["BudgetsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/budgets/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Remove a budget
         * @description Safe to repeat.
         */
        delete: operations["BudgetsController_archive"];
        options?: never;
        head?: never;
        /** Change a budget’s amount */
        patch: operations["BudgetsController_update"];
        trace?: never;
    };
    "/v1/habits": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My logging streak and badges
         * @description Rewards the habit of logging, never of spending less. A streak is not broken until a whole day passes without an entry. A day counts for the day the transaction happened, so entries synced later from offline still count.
         */
        get: operations["HabitsController_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/habits/no-spend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Say "nothing spent today"
         * @description Counts as a logged day for your streak and your week, so nobody has to invent an entry. Safe to repeat. Returns the same picture as GET /v1/habits.
         */
        post: operations["HabitsController_noSpend"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/recaps": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My monthly wrap: the month just finished, and past wraps
         * @description A wrap exists for a finished month in which you logged on at least 5 days. Your own numbers only; never compared with anyone else.
         */
        get: operations["RecapController_latest"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/recaps/{period}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * One monthly wrap
         * @description Built the first time it is opened and kept as it was. A month that is not over, or had fewer than 5 logged days, has none.
         */
        get: operations["RecapController_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/recaps/{period}/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Rebuild a wrap
         * @description Picks up entries added after the month closed. Your "Not now" is kept.
         */
        post: operations["RecapController_refresh"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/recaps/{period}/dismiss": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Not now
         * @description Hides the Home card for that month. The wrap stays available. Safe to repeat.
         */
        post: operations["RecapController_dismiss"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/recaps/{period}/share": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Get a link to share this wrap
         * @description The link shows only counts (days logged, best streak, milestones): never amounts, categories or your name. Asking again returns the same link with fresh counts.
         */
        post: operations["RecapController_share"];
        /**
         * Stop sharing this wrap
         * @description The link stops working for good. Sharing again makes a new one. Safe to repeat.
         */
        delete: operations["RecapController_stopSharing"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/public/wraps/{token}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A shared wrap
         * @description Counts only. The same answer for a link that never existed and one that was stopped.
         */
        get: operations["PublicWrapController_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/capture/text": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Turn a short message into a draft entry
         * @description Type it the way you would say it: "airtime 500", "gave mum 5k", "bus 300 yesterday", "received 20k from Ada". You get back a DRAFT to confirm: amount, income or expense, category, account, date. Nothing is saved yet. Save it with `POST /v1/entries`, then call `confirm` so we learn whether we got it right. If `canSave` is false, no amount was found. If `reasons` is not empty, ask the person to check those points.
         */
        post: operations["CaptureController_text"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/capture/voice": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Turn a short voice note into a draft entry
         * @description Send one short audio recording (about 20 seconds at most) as the `audio` field. It is turned into text by the AI gateway and then read by the same rules as typed text, so you get the same DRAFT to confirm. The audio is not stored. Needs the person to have agreed to `AI_PROCESSING`, and there is a daily limit. Errors carry `details.reason`: `CONSENT_REQUIRED`, `QUOTA_REACHED`, `AI_NOT_CONFIGURED`, `AI_UNAVAILABLE` or `NOTHING_HEARD`.
         */
        post: operations["CaptureController_voice"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/capture/receipt": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Turn a photo or PDF of a receipt into a draft entry
         * @description Send one photo (JPEG, PNG or WebP, at most 3 MB: compress it on the phone first) or one PDF (at most 2 MB) as the `image` field. A photo is read by a vision model; a PDF has its words taken out and read by a cheaper text model, with your own name and long numbers removed first. You get the same DRAFT to confirm as for text and voice: money out, or money in for a credit alert. The file is not stored: only its fingerprint is kept, so the same file is never read twice (unless the reading instructions were improved). Needs the person to have agreed to `AI_PROCESSING`, and there is a daily limit. Errors carry `details.reason`: `CONSENT_REQUIRED`, `QUOTA_REACHED`, `AI_NOT_CONFIGURED`, `AI_UNAVAILABLE`, `RECEIPT_UNREADABLE`, `RECEIPT_PDF_PICTURE` (a PDF with no words in it) or `DUPLICATE_RECEIPT` (with the `entryId` it became).
         */
        post: operations["CaptureController_receipt"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/capture/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a capture and its draft */
        get: operations["CaptureController_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/capture/{id}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Say which entry this draft became
         * @description Call after saving the entry. We compare what you saved with our draft: if you changed nothing it counts as correct, otherwise we keep what you changed as a labelled example. Safe to repeat.
         */
        post: operations["CaptureController_confirm"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/insights/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Spending summary for a period
         * @description What the home screen needs: totals, change against the period before, your top three spending areas, and a bar per day. Days, weeks (Monday to Sunday) and months follow YOUR timezone.
         */
        get: operations["InsightsController_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/insights/weekly": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Your weekly digest
         * @description One summary, one pattern, one practical tip, written in your language (English and Pidgin today; Yoruba, Igbo and Hausa fall back to English). Built only from your own numbers, never judgemental, and never recommends a financial product. The `recap` part contains no amounts, so it is safe to share.
         */
        get: operations["InsightsController_weekly"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/insights/weekday-pattern": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Your usual day of the week
         * @description The usual amount spent (or received) on each weekday over the last few finished weeks, quiet weeks included. Amounts and weekdays only: no names, shops or notes. `enough: false` means fewer than 3 weeks have anything logged, so the app should say nothing rather than guess. Weeks (Monday to Sunday) and weekdays follow YOUR timezone. A category can narrow spending, and includes its sub-categories.
         */
        get: operations["InsightsController_weekdayPattern"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/notifications/preferences": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My notification settings
         * @description One entry per kind of notification, with sensible defaults until you change them: the daily reminder and weekly summary go to your phone and your email; budget alerts to your phone; WhatsApp is never on by default. Quiet hours default to 22:00 to 07:00.
         */
        get: operations["NotificationsController_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/notifications/preferences/{type}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Change one notification setting
         * @description Switch it on or off, choose where it goes (push, in-app, email, WhatsApp), and set quiet hours. WhatsApp can only be chosen after you consent to WhatsApp messages (`PUT /v1/me/consents/WHATSAPP_MESSAGING`).
         */
        patch: operations["NotificationsController_update"];
        trace?: never;
    };
    "/v1/push/subscribe": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Allow push notifications on this device
         * @description Send the subscription your browser gives you. Only real push-service addresses are accepted. One device per account for now.
         */
        post: operations["NotificationsController_subscribe"];
        /**
         * Stop push notifications on this device
         * @description Safe to repeat.
         */
        delete: operations["NotificationsController_unsubscribe"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/push/devices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Allow notifications in the PennyPlan app on this phone
         * @description Call after sign-in once notifications are allowed, and again when the token changes or the app is updated. Safe to repeat. A token registered by another account on this phone moves to you; it is never shared. Notices go to the phone the same way as web push: same settings, same quiet hours, once each.
         */
        put: operations["PushDevicesController_register"];
        post?: never;
        /**
         * Stop notifications in the PennyPlan app on this phone
         * @description Call BEFORE signing out (it needs the session). Only your own phones are affected. Safe to repeat.
         */
        delete: operations["PushDevicesController_unregister"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/notifications/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send myself a test notification
         * @description Sends one test push to each of the signed-in person's phones (browser and PennyPlan app) and one test email, right now, and says for each whether it worked. For checking a setup; it never counts as a reminder.
         */
        post: operations["NotificationTestController_send"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/notice": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The waiting notice and how far it has gone
         * @description Counts only: no names and no addresses.
         */
        get: operations["NoticesController_status"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/notice/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Email the notice to yourself only */
        post: operations["NoticesController_test"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/notice/send": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send the notice to everyone
         * @description Queues it; the reminder pass sends it in batches. Also carries on after a stop. Nobody is sent it twice.
         */
        post: operations["NoticesController_send"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/notice/stop": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Stop sending
         * @description Those already sent stay sent. Send carries on from where it stopped.
         */
        post: operations["NoticesController_stop"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/consents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * What I have agreed to
         * @description One entry per purpose. Nothing is agreed to until you say yes.
         */
        get: operations["PrivacyController_consents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/consents/{purpose}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Say yes or no to one purpose
         * @description Every change is kept as part of your record. Repeating your current answer changes nothing. Withdrawing WHATSAPP_MESSAGING also switches WhatsApp notifications off.
         */
        put: operations["PrivacyController_setConsent"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Download all my data
         * @description Everything PennyPlan holds about you. `format=json` (default) is complete; `format=csv` is your entries as a spreadsheet. Amounts are in kobo, with a naira column in the spreadsheet.
         */
        get: operations["PrivacyController_export"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/survey": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My answers to the "Help shape PennyPlan" survey
         * @description Only your own. status is "none" until you open it.
         */
        get: operations["SurveyController_mine"];
        /**
         * Save my answers
         * @description Saved as you go, so leaving halfway still counts. Any question can be skipped. Safe to repeat: the answers are added to what is already saved.
         */
        put: operations["SurveyController_save"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/public/survey": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Save a survey answer without an account
         * @description Safe to repeat: with the guestId from the first save, answers are added to what is saved. Any question can be skipped. Name and email are optional. Nothing here creates an account.
         */
        post: operations["PublicSurveyController_save"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/overview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * People and sign-ups
         * @description Totals, new sign-ups by where they came from (?ref=) and how many of each logged something, and sign-ups per day. Counts only.
         */
        get: operations["AdminController_overview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/survey": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Survey results
         * @description How many chose each answer to each question, the "very disappointed" share, and answers by source. Each person counts once, signed in or not.
         */
        get: operations["AdminController_survey"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/survey/responses": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Survey answers, one person at a time
         * @description Newest first, with the free-text answers and the name and email people chose to leave. Personal data: the read is logged (who, not what).
         */
        get: operations["AdminController_responses"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/whatsapp/link": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * My WhatsApp link
         * @description Whether logging by WhatsApp is available, whether you agreed to it, and whether a number is linked (masked) or a code is waiting.
         */
        get: operations["WhatsAppController_status"];
        put?: never;
        /**
         * Get a code to link my WhatsApp number
         * @description Needs your consent to WhatsApp messages first. Send "LINK <code>" from the number you want to use; it is linked only then. The code works once and lasts 15 minutes.
         */
        post: operations["WhatsAppController_start"];
        /**
         * Unlink my WhatsApp number
         * @description Safe to repeat.
         */
        delete: operations["WhatsAppController_unlink"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/statements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Email me a spending statement
         * @description A PDF of the signed-in person's own entries for a period, sent to the address on their account. At most five a day. Days are in the person's time zone.
         */
        post: operations["StatementController_request"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/business/statements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Email me my business statement
         * @description A PDF of the signed-in person's own business for a period (sales, costs by category, gross and net profit, margin, capital, withdrawals, the cash it should have, and every entry), sent to the address on their account. Its totals are the summary’s for the same days. Shares the limit of five statements a day with the spending statement. Days are in the person’s time zone.
         */
        post: operations["BusinessStatementController_request"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["HealthController_live"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/health/ready": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["HealthController_ready"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/app/version": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Is this app version still supported?
         * @description The minimum and latest app versions, and, given `current`, whether the app must or may update.
         */
        get: operations["AppVersionController_version"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ErrorResponse: {
            /**
             * @description Stable machine-readable code
             * @example UNAUTHORIZED
             */
            code: string;
            /**
             * @description Safe, human-readable message
             * @example Invalid or expired token
             */
            message: string;
            /**
             * @description Extra detail, e.g. the list of validation problems on a 400
             * @example [
             *       "language: Invalid option"
             *     ]
             */
            details?: Record<string, never>;
        };
        MeResponse: {
            id: string;
            email: string | null;
            phone: string | null;
            name: string | null;
            /** @description Names on the person's bank accounts, used to recognise them on transfer receipts */
            bankNames: string[];
            /** @description The first-visit guided tours this person has finished or skipped, so each shows once per person */
            toursSeen: string[];
            image: string | null;
            /** @enum {string} */
            role: "USER" | "ORG_ADMIN" | "ADMIN";
            /** @enum {string} */
            language: "EN" | "PCM" | "YO" | "IG" | "HA";
            /** @enum {string|null} */
            incomePattern: "DAILY" | "WEEKLY" | "MONTHLY" | "IRREGULAR" | null;
            /**
             * @description What they said they will use PennyPlan for. null: never asked
             * @enum {string|null}
             */
            useFor: "PERSONAL" | "BUSINESS" | "BOTH" | null;
            /**
             * Format: date-time
             * @description When first-run setup was finished. null: not finished
             */
            onboardedAt: string | null;
            /** @example Africa/Lagos */
            timezone: string;
            /** Format: date-time */
            createdAt: string;
        };
        UpdateMeRequest: {
            name?: string;
            bankNames?: string[];
            /** @description Replaces the list of guided tours already seen */
            toursSeen?: string[];
            /** @enum {string} */
            language?: "EN" | "PCM" | "YO" | "IG" | "HA";
            /** @enum {string} */
            incomePattern?: "DAILY" | "WEEKLY" | "MONTHLY" | "IRREGULAR";
            /** @enum {string} */
            useFor?: "PERSONAL" | "BUSINESS" | "BOTH";
            /**
             * @description Send true when setup is finished; the server records the time
             * @enum {boolean}
             */
            onboarded?: true;
            /** @example Africa/Lagos */
            timezone?: string;
        };
        EntryResponse: {
            /**
             * @description Generated by the client
             * @example 3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b
             */
            id: string;
            /** @enum {string} */
            type: "EXPENSE" | "INCOME";
            /**
             * @description Whole kobo. 150000 kobo = NGN 1,500
             * @example 150000
             */
            amountKobo: number;
            /** @example NGN */
            currency: string;
            categoryId: string | null;
            accountId: string | null;
            /**
             * Format: date-time
             * @description When the transaction happened
             */
            occurredAt: string;
            note: string | null;
            counterparty: string | null;
            /** @enum {string} */
            source: "MANUAL" | "WHATSAPP" | "VOICE" | "ALERT" | "RECEIPT" | "IMPORT";
            /** @description 0 to 1; how sure the capture was */
            confidence: number | null;
            /** @description The debt this entry repays, or null. A linked expense always has the debt repayment category */
            debtId: string | null;
            /**
             * @description Null for a personal entry. A business entry has no categoryId and no debtId
             * @enum {string|null}
             */
            businessKind: "SALE" | "COST" | "CAPITAL_IN" | "OWNER_DRAW" | null;
            /**
             * @description Set on a business COST only
             * @enum {string|null}
             */
            businessCategory: "STOCK" | "PACKAGING" | "SPOILAGE" | "TRANSPORT" | "DELIVERY" | "RENT" | "STAFF" | "UTILITIES" | "ELECTRICITY" | "WATER" | "DATA_AIRTIME" | "EQUIPMENT" | "REPAIRS" | "SUPPLIES" | "MARKETING" | "FEES" | "LEVIES" | "OTHER" | null;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            /**
             * Format: date-time
             * @description The client’s last edit time (drives last-write-wins)
             */
            clientUpdatedAt: string;
            /**
             * Format: date-time
             * @description Set when the entry was deleted
             */
            deletedAt: string | null;
        };
        EntryPage: {
            items: components["schemas"]["EntryResponse"][];
            /** @description Pass as ?cursor= to get the next page. Null on the last page */
            nextCursor: string | null;
        };
        CreateEntryRequest: {
            /**
             * @description A UUID you generate. Sending the same id again never creates a duplicate
             * @example 3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b
             */
            id: string;
            /** @enum {string} */
            type: "EXPENSE" | "INCOME";
            /**
             * @description Whole kobo; decimals are rejected
             * @example 50000
             */
            amountKobo: number;
            /**
             * Format: date-time
             * @example 2026-10-16T09:30:00Z
             */
            occurredAt: string;
            /** @example cat_airtime_data */
            categoryId?: string | null;
            accountId?: string | null;
            /** @example airtime */
            note?: string | null;
            counterparty?: string | null;
            /**
             * @default MANUAL
             * @enum {string}
             */
            source: "MANUAL" | "WHATSAPP" | "VOICE" | "ALERT" | "RECEIPT";
            confidence?: number | null;
            /** @description The debt this entry repays. Never refused: if the debt is unknown or does not fit, the entry is saved without the link */
            debtId?: string | null;
            /**
             * @description Set only on a business entry (Business mode). SALE and CAPITAL_IN are INCOME; COST and OWNER_DRAW are EXPENSE. The business is always the signed-in person’s own, decided by the server. From someone with no business it is ignored and the entry is saved as personal
             * @enum {string|null}
             */
            businessKind?: "SALE" | "COST" | "CAPITAL_IN" | "OWNER_DRAW" | null;
            /**
             * @description Required for a business COST, absent otherwise
             * @enum {string|null}
             */
            businessCategory?: "STOCK" | "PACKAGING" | "SPOILAGE" | "TRANSPORT" | "DELIVERY" | "RENT" | "STAFF" | "UTILITIES" | "ELECTRICITY" | "WATER" | "DATA_AIRTIME" | "EQUIPMENT" | "REPAIRS" | "SUPPLIES" | "MARKETING" | "FEES" | "LEVIES" | "OTHER" | null;
            /**
             * Format: date-time
             * @description Defaults to now
             */
            clientUpdatedAt?: string;
        };
        SyncEntryRequest: {
            /**
             * @description A UUID you generate. Sending the same id again never creates a duplicate
             * @example 3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b
             */
            id: string;
            /** @enum {string} */
            type: "EXPENSE" | "INCOME";
            /**
             * @description Whole kobo; decimals are rejected
             * @example 50000
             */
            amountKobo: number;
            /**
             * Format: date-time
             * @example 2026-10-16T09:30:00Z
             */
            occurredAt: string;
            /** @example cat_airtime_data */
            categoryId?: string | null;
            accountId?: string | null;
            /** @example airtime */
            note?: string | null;
            counterparty?: string | null;
            /**
             * @default MANUAL
             * @enum {string}
             */
            source: "MANUAL" | "WHATSAPP" | "VOICE" | "ALERT" | "RECEIPT";
            confidence?: number | null;
            /** @description The debt this entry repays. Never refused: if the debt is unknown or does not fit, the entry is saved without the link */
            debtId?: string | null;
            /**
             * @description Set only on a business entry (Business mode). SALE and CAPITAL_IN are INCOME; COST and OWNER_DRAW are EXPENSE. The business is always the signed-in person’s own, decided by the server. From someone with no business it is ignored and the entry is saved as personal
             * @enum {string|null}
             */
            businessKind?: "SALE" | "COST" | "CAPITAL_IN" | "OWNER_DRAW" | null;
            /**
             * @description Required for a business COST, absent otherwise
             * @enum {string|null}
             */
            businessCategory?: "STOCK" | "PACKAGING" | "SPOILAGE" | "TRANSPORT" | "DELIVERY" | "RENT" | "STAFF" | "UTILITIES" | "ELECTRICITY" | "WATER" | "DATA_AIRTIME" | "EQUIPMENT" | "REPAIRS" | "SUPPLIES" | "MARKETING" | "FEES" | "LEVIES" | "OTHER" | null;
            /**
             * Format: date-time
             * @description Required for sync: when the client last edited this entry
             */
            clientUpdatedAt?: string;
            /**
             * @description true marks this entry as deleted
             * @default false
             */
            deleted: boolean;
        };
        SyncRequest: {
            /** @description Up to 200 entries, oldest first */
            entries: components["schemas"]["SyncEntryRequest"][];
        };
        SyncError: {
            code: string;
            message: string;
            details?: Record<string, never>;
        };
        SyncResultResponse: {
            id: string | null;
            /**
             * @description "stale" means the server already has a newer edit and kept it
             * @enum {string}
             */
            status: "created" | "updated" | "unchanged" | "stale" | "rejected";
            /** @description The server’s version after this item was handled */
            entry?: components["schemas"]["EntryResponse"];
            error?: components["schemas"]["SyncError"];
        };
        SyncResponse: {
            /** @description One result per submitted entry, in the same order */
            results: components["schemas"]["SyncResultResponse"][];
        };
        UpdateEntryRequest: {
            /** @enum {string} */
            type?: "EXPENSE" | "INCOME";
            amountKobo?: number;
            /** Format: date-time */
            occurredAt?: string;
            categoryId?: Record<string, never> | null;
            accountId?: string | null;
            note?: string | null;
            counterparty?: string | null;
            /** @description Link to, change or remove (null) the debt this entry repays */
            debtId?: string | null;
            /**
             * @description Set only on a business entry (Business mode). SALE and CAPITAL_IN are INCOME; COST and OWNER_DRAW are EXPENSE. The business is always the signed-in person’s own, decided by the server. From someone with no business it is ignored and the entry is saved as personal. null moves the entry back to personal; a new kind alone also sets the type
             * @enum {string|null}
             */
            businessKind?: "SALE" | "COST" | "CAPITAL_IN" | "OWNER_DRAW" | null;
            /**
             * @description Required for a business COST, absent otherwise
             * @enum {string|null}
             */
            businessCategory?: "STOCK" | "PACKAGING" | "SPOILAGE" | "TRANSPORT" | "DELIVERY" | "RENT" | "STAFF" | "UTILITIES" | "ELECTRICITY" | "WATER" | "DATA_AIRTIME" | "EQUIPMENT" | "REPAIRS" | "SUPPLIES" | "MARKETING" | "FEES" | "LEVIES" | "OTHER" | null;
            /** Format: date-time */
            clientUpdatedAt?: string;
        };
        AccountResponse: {
            id: string;
            /** @example OPay */
            name: string;
            /** @enum {string} */
            type: "BANK" | "WALLET" | "CASH" | "AJO" | "OTHER";
            /** @description Typed in by you; PennyPlan never reads bank balances */
            openingBalanceKobo: number | null;
            /** Format: date-time */
            archivedAt: string | null;
            /** Format: date-time */
            createdAt: string;
        };
        CreateAccountRequest: {
            /** @example OPay */
            name: string;
            /** @enum {string} */
            type: "BANK" | "WALLET" | "CASH" | "AJO" | "OTHER";
            openingBalanceKobo?: number | null;
        };
        UpdateAccountRequest: {
            name?: string;
            /** @enum {string} */
            type?: "BANK" | "WALLET" | "CASH" | "AJO" | "OTHER";
            openingBalanceKobo?: number | null;
        };
        CategoryResponse: {
            /** @example cat_airtime_data */
            id: string;
            /** @example Airtime & data */
            name: string;
            /** @enum {string} */
            kind: "EXPENSE" | "INCOME";
            parentId: string | null;
            /** @example smartphone */
            icon: string | null;
            /** @description true for the built-in categories, which cannot be changed */
            isDefault: boolean;
            sortOrder: number;
        };
        CreateCategoryRequest: {
            /** @example Generator fuel */
            name: string;
            /** @enum {string} */
            kind: "EXPENSE" | "INCOME";
            /** @description A category or built-in to nest under (one level deep, same kind) */
            parentId?: string | null;
            icon?: string | null;
        };
        UpdateCategoryRequest: {
            name?: string;
            icon?: string | null;
        };
        DebtIncreaseResponse: {
            /**
             * @description Generated by the client
             * @example 3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b
             */
            id: string;
            /** @example 3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b */
            debtId: string;
            /**
             * @description Whole kobo borrowed on top of the first amount
             * @example 1000000
             */
            amountKobo: number;
            /**
             * @description A calendar day
             * @example 2026-11-03
             */
            addedOn: string;
            note: string | null;
            /** Format: date-time */
            clientUpdatedAt: string;
            /**
             * Format: date-time
             * @description Set when this was undone
             */
            deletedAt: string | null;
        };
        DebtViewResponse: {
            /**
             * @description Generated by the client
             * @example 3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b
             */
            id: string;
            /**
             * @description `OWED_TO_ME` is reserved for later; the app only uses `I_OWE` for now
             * @enum {string}
             */
            direction: "I_OWE" | "OWED_TO_ME";
            /**
             * @description Private to the person. Never shown to anyone else
             * @example Tunde
             */
            personName: string;
            /**
             * @description Whole kobo first owed. "Borrowed more" rows add to it
             * @example 5000000
             */
            initialKobo: number;
            /**
             * @description A calendar day
             * @example 2026-12-01
             */
            dueOn: string | null;
            note: string | null;
            /**
             * Format: date-time
             * @description Set when the person closed the debt without paying it all
             */
            forgivenAt: string | null;
            /**
             * Format: date-time
             * @description When the "cleared" moment was shown, so no other device shows it again
             */
            celebratedAt: string | null;
            /**
             * Format: date-time
             * @description The client’s last edit time (drives last-write-wins)
             */
            clientUpdatedAt: string;
            /** Format: date-time */
            createdAt: string;
            /**
             * Format: date-time
             * @description Set when the debt was deleted
             */
            deletedAt: string | null;
            /** @description "Borrowed more" rows that are not undone, oldest first */
            increases: components["schemas"]["DebtIncreaseResponse"][];
            /** @description First amount plus every increase, in whole kobo */
            totalKobo: number;
            /** @description The sum of the entries that repay this debt */
            paidKobo: number;
            /** @description Never below 0 */
            remainingKobo: number;
            /** @description How much more than the total was paid; 0 normally */
            overpaidKobo: number;
            /**
             * @description Worked out, never stored
             * @enum {string}
             */
            status: "OPEN" | "CLEARED" | "FORGIVEN";
            /**
             * Format: date-time
             * @description When the payment that finished the debt was made; null while open
             */
            clearedAt: string | null;
        };
        DebtListResponse: {
            /** @description Every debt that is not deleted, oldest first (at most 200) */
            items: components["schemas"]["DebtViewResponse"][];
        };
        SyncDebtItemRequest: {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "debt";
            /**
             * @description A UUID you generate. Sending the same id again never creates a duplicate
             * @example 3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b
             */
            id: string;
            /**
             * @default I_OWE
             * @enum {string}
             */
            direction: "I_OWE" | "OWED_TO_ME";
            /** @example Tunde */
            personName: string;
            /**
             * @description Whole kobo; decimals are rejected
             * @example 5000000
             */
            initialKobo: number;
            /** @example 2026-12-01 */
            dueOn?: string | null;
            note?: string | null;
            /** Format: date-time */
            forgivenAt?: string | null;
            /** Format: date-time */
            celebratedAt?: string | null;
            /**
             * Format: date-time
             * @description Required: when the client last edited this debt
             */
            clientUpdatedAt: string;
            /**
             * @description true marks this debt as deleted. Its repayments stay in the ledger as ordinary spending
             * @default false
             */
            deleted: boolean;
        };
        SyncIncreaseItemRequest: {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "increase";
            /** @example 3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b */
            id: string;
            /**
             * @description The debt this is added to. Send the debt first
             * @example 3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b
             */
            debtId: string;
            /** @example 1000000 */
            amountKobo: number;
            /**
             * @description A calendar day
             * @example 2026-11-03
             */
            addedOn: string;
            note?: string | null;
            /** Format: date-time */
            clientUpdatedAt: string;
            /**
             * @description true undoes this increase
             * @default false
             */
            deleted: boolean;
        };
        DebtSyncRequest: {
            /** @description Up to 200 changes, oldest first. A debt must come before the increases that belong to it */
            items: (components["schemas"]["SyncDebtItemRequest"] | components["schemas"]["SyncIncreaseItemRequest"])[];
        };
        DebtResponse: {
            /**
             * @description Generated by the client
             * @example 3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b
             */
            id: string;
            /**
             * @description `OWED_TO_ME` is reserved for later; the app only uses `I_OWE` for now
             * @enum {string}
             */
            direction: "I_OWE" | "OWED_TO_ME";
            /**
             * @description Private to the person. Never shown to anyone else
             * @example Tunde
             */
            personName: string;
            /**
             * @description Whole kobo first owed. "Borrowed more" rows add to it
             * @example 5000000
             */
            initialKobo: number;
            /**
             * @description A calendar day
             * @example 2026-12-01
             */
            dueOn: string | null;
            note: string | null;
            /**
             * Format: date-time
             * @description Set when the person closed the debt without paying it all
             */
            forgivenAt: string | null;
            /**
             * Format: date-time
             * @description When the "cleared" moment was shown, so no other device shows it again
             */
            celebratedAt: string | null;
            /**
             * Format: date-time
             * @description The client’s last edit time (drives last-write-wins)
             */
            clientUpdatedAt: string;
            /** Format: date-time */
            createdAt: string;
            /**
             * Format: date-time
             * @description Set when the debt was deleted
             */
            deletedAt: string | null;
        };
        DebtSyncError: {
            code: string;
            message: string;
            details?: Record<string, never>;
        };
        DebtSyncResultResponse: {
            id: string | null;
            /** @enum {string|null} */
            kind: "debt" | "increase" | null;
            /**
             * @description "stale" means the server already has a newer edit and kept it
             * @enum {string}
             */
            status: "created" | "updated" | "unchanged" | "stale" | "rejected";
            /** @description The server’s version, for a debt item */
            debt?: components["schemas"]["DebtResponse"];
            /** @description The server’s version, for an increase item */
            increase?: components["schemas"]["DebtIncreaseResponse"];
            error?: components["schemas"]["DebtSyncError"];
        };
        DebtSyncResponse: {
            /** @description One result per submitted item, in the same order */
            results: components["schemas"]["DebtSyncResultResponse"][];
        };
        CreateBusinessRequest: {
            /** @example Ike's Kitchen */
            name: string;
            /**
             * @description A calendar day, not in the future
             * @example 2026-09-01
             */
            startedOn: string;
            /** @description Whole kobo, optional */
            openingCashKobo?: number | null;
            /**
             * @description What the business sells. Required; OTHER when none fits
             * @enum {string}
             */
            sells: "FOOD" | "FASHION" | "BEAUTY" | "PHONES_GADGETS" | "PROVISIONS" | "SERVICES" | "OTHER";
        };
        BusinessResponse: {
            /** @example Ike's Kitchen */
            name: string;
            /**
             * @description A calendar day
             * @example 2026-09-01
             */
            startedOn: string;
            /** @description Whole kobo. Cash the business had when the person started logging it */
            openingCashKobo: number | null;
            /**
             * @description What the business sells, for sale suggestions. null for a business set up before it was asked
             * @enum {string|null}
             */
            sells: "FOOD" | "FASHION" | "BEAUTY" | "PHONES_GADGETS" | "PROVISIONS" | "SERVICES" | "OTHER" | null;
            /** @description true when Business mode is turned off. The data is kept */
            paused: boolean;
            /** Format: date-time */
            createdAt: string;
        };
        UpdateBusinessRequest: {
            name?: string;
            /** @example 2026-09-01 */
            startedOn?: string;
            /** @description Whole kobo; null clears it */
            openingCashKobo?: number | null;
            /**
             * @description What the business sells. Can be changed, not cleared
             * @enum {string}
             */
            sells?: "FOOD" | "FASHION" | "BEAUTY" | "PHONES_GADGETS" | "PROVISIONS" | "SERVICES" | "OTHER";
            /** @description true turns Business mode off (the data is kept); false turns it back on */
            paused?: boolean;
        };
        CategoryCost: {
            /** @enum {string} */
            category: "STOCK" | "PACKAGING" | "SPOILAGE" | "TRANSPORT" | "DELIVERY" | "RENT" | "STAFF" | "UTILITIES" | "ELECTRICITY" | "WATER" | "DATA_AIRTIME" | "EQUIPMENT" | "REPAIRS" | "SUPPLIES" | "MARKETING" | "FEES" | "LEVIES" | "OTHER";
            /** @description Whole kobo */
            amountKobo: number;
        };
        BusinessDayNet: {
            /** @example 2026-12-06 */
            day: string;
            /** @description Whole kobo; can be below zero */
            netProfitKobo: number;
        };
        BusinessDayRow: {
            /** @example 2026-12-06 */
            day: string;
            salesKobo: number;
            costsKobo: number;
            /** @description Can be below zero */
            netProfitKobo: number;
        };
        PeriodFiguresResponse: {
            salesKobo: number;
            /** @description Stock and packaging */
            costOfGoodsKobo: number;
            /** @description Every other cost */
            operatingCostsKobo: number;
            /** @description Sales minus cost of goods */
            grossProfitKobo: number;
            /** @description Sales minus all costs. Capital and withdrawals are not part of it */
            netProfitKobo: number;
            /** @description Whole percent of sales, rounded toward zero; null with no sales */
            marginPercent: number | null;
            capitalInKobo: number;
            withdrawalsKobo: number;
            /** @description Biggest first */
            costsByCategory: components["schemas"]["CategoryCost"][];
            /** @description Among days with a sale or a cost; a tie goes to the earlier day */
            bestDay: components["schemas"]["BusinessDayNet"] | null;
            worstDay: components["schemas"]["BusinessDayNet"] | null;
            /** @description One row for every day, zeros included */
            daily: components["schemas"]["BusinessDayRow"][];
        };
        AllTimeFiguresResponse: {
            capitalInKobo: number;
            withdrawalsKobo: number;
            netProfitKobo: number;
            /** @description Opening cash + capital + sales - costs - withdrawals. An estimate from what was logged, not a balance */
            cashEstimateKobo: number;
            /** @description All-time net profit, never below 0; null when no capital was put in */
            earnedBackKobo: number | null;
        };
        BusinessSummaryResponse: {
            /** @example Ike's Kitchen */
            name: string;
            /**
             * @description First day covered
             * @example 2026-12-01
             */
            from: string;
            /**
             * @description Last day covered (never after today)
             * @example 2026-12-06
             */
            to: string;
            period: components["schemas"]["PeriodFiguresResponse"];
            /** @description Since the business started being logged, whatever days were asked */
            allTime: components["schemas"]["AllTimeFiguresResponse"];
        };
        AskRequest: {
            /** @example How much did I spend on food this month? */
            question: string;
        };
        AskResponse: {
            /** @description A short, plain answer written from your own numbers */
            answer: string;
        };
        SafeToSpendResponse: {
            /**
             * @description What the figure is based on
             * @enum {string}
             */
            basis: "budget" | "recent_income" | "none";
            /** @enum {string} */
            period: "WEEK" | "MONTH";
            /** @description What you could spend each remaining day. Null when there is nothing to base it on */
            dailyAllowanceKobo: number | null;
            spentTodayKobo: number;
            /** @description Allowance minus today’s spending. Negative means past today’s amount */
            leftTodayKobo: number | null;
            /** @description Left of the whole period’s money */
            remainingInPeriodKobo: number | null;
            daysLeft: number;
            /** Format: date-time */
            periodStart: string;
            /** Format: date-time */
            periodEnd: string;
            /** @description A plain, kind sentence you can show as is */
            message: string;
        };
        HistoryPeriodResponse: {
            /** Format: date-time */
            start: string;
            /**
             * Format: date-time
             * @description The start of the next period (exclusive)
             */
            end: string;
            spentKobo: number;
            /** @description The limit in effect when the period ended. Null if you had no such budget then */
            limitKobo: number | null;
            /** @example 74 */
            percentUsed: number | null;
            /**
             * @description Null when there was no limit
             * @enum {string|null}
             */
            status: "on_track" | "near" | "over" | null;
            /** @description False when the limit comes from before we began recording changes, so an earlier edit may be missing */
            exact: boolean;
        };
        HistorySummaryResponse: {
            /** @description Periods that had a budget */
            countedPeriods: number;
            /** @description Of those, how many stayed within the limit */
            underLimitCount: number;
            averagePercentUsed: number | null;
            /** @description What was left under the limit, added up. A plain record, never a balance: PennyPlan holds no money */
            unspentKobo: number;
        };
        BudgetHistoryResponse: {
            /** @enum {string} */
            period: "WEEK" | "MONTH";
            categoryId: string | null;
            /**
             * @description Null for all spending
             * @example Food
             */
            categoryName: string | null;
            /** @description Finished periods, oldest first. The current one is not included */
            periods: components["schemas"]["HistoryPeriodResponse"][];
            summary: components["schemas"]["HistorySummaryResponse"];
        };
        BudgetActivityResponse: {
            budgetId: string;
            /** @description Expenses logged this week/month that count toward this budget */
            entryCount: number;
            /** Format: date-time */
            lastEntryAt: string | null;
        };
        BudgetResponse: {
            id: string;
            categoryId: string | null;
            /**
             * @description Null for an overall budget
             * @example Food
             */
            categoryName: string | null;
            /** @enum {string} */
            period: "WEEK" | "MONTH";
            amountKobo: number;
            /** @description Spent so far this week/month */
            spentKobo: number;
            /** @description Left this period. Negative once it is used up */
            remainingKobo: number;
            /** @example 62 */
            percentUsed: number;
            /**
             * @description under 80% / 80-100% / over
             * @enum {string}
             */
            status: "on_track" | "near" | "over";
            /** Format: date-time */
            periodStart: string;
            /**
             * Format: date-time
             * @description The start of the next period (exclusive)
             */
            periodEnd: string;
            /** @description Days left in this period, counting today */
            daysLeft: number;
        };
        CreateBudgetRequest: {
            /**
             * @description A category (and its sub-categories). Leave out for a budget on all spending
             * @example cat_food
             */
            categoryId?: string | null;
            /**
             * @description WEEK is Monday to Sunday; MONTH is the calendar month. It repeats every period
             * @enum {string}
             */
            period: "WEEK" | "MONTH";
            /**
             * @description Whole kobo. 2000000 kobo = NGN 20,000
             * @example 2000000
             */
            amountKobo: number;
        };
        UpdateBudgetRequest: {
            /** @example 2500000 */
            amountKobo: number;
        };
        StreakResponse: {
            /** @description Days in a row you logged, ending today (or yesterday, if you have not logged yet today) */
            current: number;
            longest: number;
            loggedToday: boolean;
            /**
             * @description Single missed days the streak was carried over: one a week is forgiven
             * @example [
             *       "2026-10-14"
             *     ]
             */
            restDays: string[];
        };
        WeekDay: {
            /** @example 2026-10-16 */
            date: string;
            /** @description You logged something, or said nothing was spent */
            logged: boolean;
            /** @description A missed day the streak was carried over (shown half-filled) */
            rest: boolean;
            /** @description You tapped "Nothing spent today" for this day */
            checkedIn: boolean;
        };
        WeekResponse: {
            /**
             * @description The Monday of this week, in your timezone
             * @example 2026-10-12
             */
            start: string;
            /** @description Monday to Sunday */
            days: components["schemas"]["WeekDay"][];
            daysLogged: number;
            /** @example 5 */
            target: number;
            /** @description true once you have logged on 5 of the 7 days */
            badgeEarned: boolean;
        };
        StarterResponse: {
            /**
             * @description The day you joined
             * @example 2026-10-15
             */
            startedOn: string;
            /** @description Which day since you joined it is today (1 is the first) */
            dayNumber: number;
            /** @description Of your first 7 days, the days you logged */
            daysLogged: number;
            target: number;
            /** @description true during your first 7 days */
            active: boolean;
            completed: boolean;
        };
        BadgeResponse: {
            /** @example STEADY_WEEK */
            key: string;
            /** Format: date-time */
            earnedAt: string;
        };
        HabitsResponse: {
            streak: components["schemas"]["StreakResponse"];
            thisWeek: components["schemas"]["WeekResponse"];
            starterChallenge: components["schemas"]["StarterResponse"];
            /** @description true once you logged something today, or said nothing was spent */
            checkedInToday: boolean;
            /** @description Milestones earned, oldest first. Never removed */
            badges: components["schemas"]["BadgeResponse"][];
        };
        LatestWrapResponse: {
            /**
             * @description The month that just finished
             * @example 2026-10
             */
            period: string;
            /** @description true when that month has enough logged days (5) to have a wrap */
            ready: boolean;
            daysLogged: number;
            dismissed: boolean;
        };
        WrapsResponse: {
            latest: components["schemas"]["LatestWrapResponse"];
            /**
             * @description Months before that which have a wrap, newest first
             * @example [
             *       "2026-09"
             *     ]
             */
            past: string[];
        };
        WrapCategoryTotal: {
            name: string;
            spentKobo: number;
        };
        WrapBiggestDay: {
            /** @example 2026-10-24 */
            date: string;
            spentKobo: number;
        };
        WrapQuietStretch: {
            /** @example 2026-10-06 */
            from: string;
            /** @example 2026-10-09 */
            to: string;
            days: number;
        };
        WrapTipResponse: {
            /** @enum {string} */
            kind: "TOP_CATEGORY" | "MORE_DAYS" | "KEEP_GOING";
        };
        MonthlyWrapResponse: {
            /** @example 2026-10 */
            period: string;
            daysInMonth: number;
            /** @description Days with an entry or a "nothing spent today" check-in */
            daysLogged: number;
            entryCount: number;
            spentKobo: number;
            /** @description What the month before came to, for a plain comparison */
            previousSpentKobo: number;
            /** @description The three biggest, biggest first */
            topCategories: components["schemas"]["WrapCategoryTotal"][];
            biggestDay: components["schemas"]["WrapBiggestDay"] | null;
            /** @description The longest run of logged days that spent little */
            quietStretch: components["schemas"]["WrapQuietStretch"] | null;
            /** @description Your best streak up to the end of that month */
            bestStreak: number;
            /** @description Milestones first earned that month */
            badges: string[];
            tip: components["schemas"]["WrapTipResponse"];
            /** @description The tip as a sentence, in your language */
            tipText: string;
            /** @description true once you tapped "Not now" on the Home card */
            dismissed: boolean;
        };
        WrapShareResponse: {
            /**
             * @description The secret part of the share link: the web app opens it at /w/{token}
             * @example Zk3l0u2b7X1c9Vq8Hn4T_w
             */
            token: string;
        };
        SharedWrapResponse: {
            /** @example 2026-10 */
            period: string;
            daysLogged: number;
            daysInMonth: number;
            bestStreak: number;
            /** @description How many milestones were first earned that month */
            milestones: number;
        };
        CaptureTextRequest: {
            /**
             * @description What you spent or received, in your own words
             * @example gave mum 5k
             */
            text: string;
        };
        DraftCategory: {
            /** @example cat_money_given_family */
            id: string;
            /** @example money_given_family */
            key: string | null;
            /** @example Family support */
            name: string;
            /** @description The word that made us choose it, so the app can explain */
            matched: string | null;
        };
        DraftEntry: {
            /**
             * @description Whole kobo. Null when no amount was found
             * @example 500000
             */
            amountKobo: number | null;
            /** @enum {string} */
            type: "EXPENSE" | "INCOME";
            category: components["schemas"]["DraftCategory"] | null;
            accountId: string | null;
            /**
             * @description A bank or wallet you mentioned that is not one of your accounts yet
             * @example opay
             */
            accountHint: string | null;
            /** Format: date-time */
            occurredAt: string;
            note: string | null;
            counterparty: string | null;
            /**
             * @description 0 to 1: how sure we are
             * @example 0.85
             */
            confidence: number;
            /** @enum {string} */
            level: "high" | "medium" | "low";
            /** @description Plain-words reasons to double-check. Empty when it looks solid */
            reasons: string[];
            /** @description false when there is nothing to save (no amount found) */
            canSave: boolean;
        };
        DebtHintPerson: {
            /** @example Ada */
            name: string;
            /**
             * @description Whole kobo
             * @example 300000
             */
            amountKobo: number;
            note?: string | null;
        };
        DebtHint: {
            /**
             * @description repay: "paid Tunde 20k". owe: "I owe Tunde 50k". borrowed: "borrowed 50k from Tunde"
             * @enum {string}
             */
            intent: "repay" | "owe" | "borrowed";
            /**
             * @description The name as the person wrote it, tidied. Sent only back to the person who typed it
             * @example Tunde
             */
            name: string;
            /**
             * @description Whole kobo
             * @example 2000000
             */
            amountKobo: number;
            /**
             * @description What it was for, in the typed words ("for TV")
             * @example TV
             */
            note?: string | null;
            /**
             * @description When they said they would pay, as a local day
             * @example 2026-12-15
             */
            dueOn?: string | null;
            /** @description More people named in the same message ("I owe Tunde 5k and Ada 3k"); the fields above are the first person */
            others?: components["schemas"]["DebtHintPerson"][];
        };
        CaptureResponse: {
            id: string;
            /** @enum {string} */
            channel: "TEXT" | "VOICE" | "ALERT" | "RECEIPT" | "WHATSAPP";
            /** @enum {string} */
            status: "DRAFT" | "CONFIRMED" | "EDITED" | "FAILED";
            draft: components["schemas"]["DraftEntry"];
            /** @description The entry this became, once confirmed */
            entryId: string | null;
            /** Format: date-time */
            createdAt: string;
            /** @description For a voice note: what was heard, as text. Null for anything typed or pasted */
            transcript?: string | null;
            /** @description Typed text only: set when the words read as a debt ("paid Tunde 20k", "I owe Ada 50k"). The app offers to record it as a debt instead of spending. Read by plain rules, never by a model */
            debtHint?: components["schemas"]["DebtHint"] | null;
        };
        ConfirmCaptureRequest: {
            /** @description The id of the entry you saved from this draft (via POST /v1/entries) */
            entryId: string;
        };
        ConfirmCaptureResponse: {
            /** @enum {string} */
            status: "CONFIRMED" | "EDITED";
            /** @description true if you changed anything before saving */
            edited: boolean;
            /**
             * @description What you changed: amount, type, category, account, date
             * @example [
             *       "category"
             *     ]
             */
            changes?: string[];
        };
        TotalsResponse: {
            expenseKobo: number;
            incomeKobo: number;
            /** @description Income minus spending. Negative means more went out than came in */
            netKobo: number;
            entryCount: number;
        };
        PreviousPeriodResponse: {
            /** Format: date-time */
            start: string;
            /** Format: date-time */
            end: string;
            expenseKobo: number;
            incomeKobo: number;
        };
        TopCategoryResponse: {
            categoryId: string | null;
            /**
             * @description Sub-categories roll up to their parent
             * @example Transport
             */
            name: string;
            spentKobo: number;
            /** @example 34 */
            percentOfSpending: number;
        };
        DailySpendResponse: {
            /** @example 2026-10-16 */
            date: string;
            expenseKobo: number;
        };
        SummaryResponse: {
            /** @enum {string} */
            period: "today" | "week" | "month" | "last_week" | "last_month";
            /** Format: date-time */
            start: string;
            /**
             * Format: date-time
             * @description Exclusive
             */
            end: string;
            totals: components["schemas"]["TotalsResponse"];
            /** @description The equivalent period before this one, for comparison */
            previous: components["schemas"]["PreviousPeriodResponse"];
            /**
             * @description Spending change vs the previous period. Null when there is nothing to compare
             * @example -12
             */
            expenseChangePercent: number | null;
            /** @description Your three biggest spending areas */
            topCategories: components["schemas"]["TopCategoryResponse"][];
            /** @description One entry per day (empty for "today") */
            dailySpend: components["schemas"]["DailySpendResponse"][];
            /** @description Days in this period on which you logged something */
            daysLogged: number;
        };
        DigestPart: {
            kind: string;
            text: string;
        };
        RecapResponse: {
            headline: string;
            daysLogged: number;
            topCategory: string | null;
            streakDays: number;
        };
        WeeklyDigestResponse: {
            /**
             * @description The language the text is written in
             * @enum {string}
             */
            language: "EN" | "PCM";
            /** @description The language you chose. Differs when we have no translation yet (Yoruba, Igbo, Hausa fall back to English) */
            requestedLanguage: string;
            summary: string;
            pattern: components["schemas"]["DigestPart"];
            tip: components["schemas"]["DigestPart"];
            /** @description Safe to turn into a shareable card: it contains no money amounts */
            recap: components["schemas"]["RecapResponse"];
            /** @description The numbers behind the digest */
            summaryData: components["schemas"]["SummaryResponse"];
        };
        WeekdayStatResponse: {
            /**
             * @description 1 = Monday ... 7 = Sunday
             * @example 5
             */
            weekday: number;
            /** @description Added up over all the weeks asked for */
            totalKobo: number;
            /** @description A usual day: the total divided by the number of weeks, quiet weeks included */
            averageKobo: number;
            /** @description How many different days of this weekday had something logged */
            daysWithEntries: number;
        };
        WeekdayPatternResponse: {
            /** @enum {string} */
            type: "EXPENSE" | "INCOME";
            weeks: number;
            /** @description Weeks in which anything at all was logged */
            weeksWithEntries: number;
            /** @description False when fewer than 3 weeks have anything logged. Show nothing rather than a guess */
            enough: boolean;
            /** @description A usual week: all the weeks added up, divided by the number of weeks */
            averageWeeklyKobo: number;
            /** @description Always seven, Monday first */
            days: components["schemas"]["WeekdayStatResponse"][];
        };
        QuietHours: {
            /** @example 22:00 */
            start: string;
            /**
             * @description May be earlier than the start: the quiet window then runs past midnight
             * @example 06:00
             */
            end: string;
        };
        PrefResponse: {
            /** @enum {string} */
            type: "DAILY_REMINDER" | "OVERSPENDING_ALERT" | "WEEKLY_DIGEST" | "MONTHLY_RECAP" | "DEBT_DUE";
            enabled: boolean;
            channels: ("PUSH" | "IN_APP" | "EMAIL" | "WHATSAPP")[];
            quietHours: components["schemas"]["QuietHours"] | null;
            /**
             * @description Daily reminder only: the time you chose. null while it follows the time you usually log
             * @example 19:30
             */
            reminderTime: string | null;
            /** @description true until you change this one */
            isDefault: boolean;
        };
        UpdatePrefRequest: {
            enabled?: boolean;
            /** @description WhatsApp needs your consent first. Email needs an email on your account */
            channels?: ("PUSH" | "IN_APP" | "EMAIL" | "WHATSAPP")[];
            /** @description null switches quiet hours off. Push and email are held during quiet hours; in-app notices are not */
            quietHours?: components["schemas"]["QuietHours"] | null;
            /**
             * @description Daily reminder only, between 08:00 and 21:00. null goes back to your usual logging time
             * @example 19:30
             */
            reminderTime?: string | null;
        };
        PushKeys: {
            p256dh: string;
            auth: string;
        };
        PushSubscribeRequest: {
            /** @example https://fcm.googleapis.com/fcm/send/... */
            endpoint: string;
            keys: components["schemas"]["PushKeys"];
        };
        PushUnsubscribeRequest: {
            endpoint: string;
        };
        RegisterDeviceRequest: {
            /**
             * @description The push token the phone gave the app
             * @example ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]
             */
            token: string;
            /**
             * @description Which push service issued the token
             * @enum {string}
             */
            provider: "EXPO";
            /** @enum {string} */
            platform: "ANDROID" | "IOS";
            /**
             * @description A random id the app makes once per install (8 to 64 letters, digits, - or _). A new token from the same install replaces the old one
             * @example 0b6f2c1e-6a4b-4a43-9a51-0d2f4c7e9b11
             */
            deviceId: string;
            /**
             * @description The app version, plain numbers
             * @example 1.0.0
             */
            appVersion?: string;
        };
        UnregisterDeviceRequest: {
            /** @description The push token to stop. Give this or deviceId, not both */
            token?: string;
            /** @description The install id given at registration. Give this or token, not both */
            deviceId?: string;
        };
        NotificationTestResponse: {
            /**
             * @description sent: it was handed to the phone. no_phone: no phone has notifications switched on. not_set_up: push is not switched on at our end. gone: the phone has forgotten us. failed: the push service did not accept it.
             * @enum {string}
             */
            push: "sent" | "no_phone" | "not_set_up" | "gone" | "failed";
            /** @enum {string} */
            email: "sent" | "no_email" | "not_set_up" | "failed";
            /** @description How many browsers have web push switched on */
            phones: number;
            /**
             * @description The PennyPlan app on your phones, same meanings as push. no_phone: no app install has notifications allowed. gone: every app install has forgotten us (they are removed).
             * @enum {string}
             */
            app: "sent" | "no_phone" | "not_set_up" | "gone" | "failed";
            /** @description How many app installs have notifications allowed */
            appDevices: number;
        };
        NoticeStatusResponse: {
            /** @example legal-2027-02-01 */
            key: string;
            subject: string;
            /** @description The email as plain words */
            preview: string;
            /** @example 2027-02-01 */
            effectiveOn: string;
            /** @enum {string} */
            state: "NOT_SENT" | "SENDING" | "STOPPED" | "SENT";
            /** @enum {string|null} */
            blocked: "EMAIL_OFF" | "TOO_LATE" | null;
            recipients: number;
            sent: number;
            /** @description Addresses given up on */
            failed: number;
            /** @description Accounts with no email address */
            withoutEmail: number;
            /** @description At most this many go out in 24 hours */
            perDay: number;
        };
        NoticeTestResponse: {
            sent: boolean;
        };
        NoticeSendRequest: {
            /**
             * @description The key of the notice that was read
             * @example legal-2027-02-01
             */
            key: string;
        };
        ConsentResponse: {
            /** @enum {string} */
            purpose: "TERMS" | "PRIVACY" | "MARKETING" | "AI_PROCESSING" | "WHATSAPP_MESSAGING" | "ORG_SHARING";
            /** @description Always false until you have said yes */
            granted: boolean;
            /** @description false if you have never answered this one */
            recorded: boolean;
            /** @description The version of the notice you saw */
            version: string | null;
            /** Format: date-time */
            at: string | null;
        };
        SetConsentRequest: {
            granted: boolean;
            /**
             * @description The version of the notice you were shown
             * @example 2026-10
             */
            version?: string | null;
        };
        DeleteAccountRequest: {
            /**
             * @description Type exactly this to confirm. It cannot be undone
             * @example DELETE MY ACCOUNT
             */
            confirmation: string;
        };
        DeleteAccountResponse: {
            dataRemoved: boolean;
            /** @description false: your sign-in is removed from our login provider as a separate step */
            loginRemoved: boolean;
            note: string;
        };
        SurveyAnswers: {
            /** @enum {string} */
            logHow?: "whatsapp_text" | "voice_note" | "receipt_alert" | "in_app" | "not_yet";
            /** @description 1 is very hard, 5 is very easy */
            ease?: number;
            features?: ("budgets" | "safe_to_spend" | "whatsapp" | "voice_notes" | "receipts" | "debts" | "ask_penny" | "insights" | "wrap" | "undo")[];
            /** @enum {string} */
            whatsapp?: "great" | "misunderstands" | "not_tried";
            /** @description Only kept while whatsapp is "misunderstands" */
            whatsappIssues?: ("amount" | "category" | "joined" | "debt_as_spend" | "slow")[];
            whatsappNote?: string;
            /** @enum {string} */
            seeMoney?: "a_lot" | "a_little" | "not_yet";
            wish?: string;
            /** @enum {string} */
            disappointed?: "very" | "somewhat" | "not";
        };
        SurveyResponseBody: {
            /** @example founder-2026-11 */
            survey: string;
            /** @enum {string} */
            status: "none" | "started" | "done";
            /** @description Only the questions answered; a skipped one is missing */
            answers: components["schemas"]["SurveyAnswers"];
        };
        SaveSurveyRequest: {
            /** @description Some answers; they are added to what is already saved. An empty text or list clears that answer */
            answers: components["schemas"]["SurveyAnswers"];
            /** @description true when the person has reached the end */
            done?: boolean;
        };
        GuestContact: {
            name?: string;
            /** @example ada@example.com */
            email?: string;
        };
        GuestSaveRequest: {
            /**
             * Format: uuid
             * @description Given back by the first save; send it on every later one so they add to the same answers
             */
            guestId?: string;
            /** @description The same questions and limits as PUT /v1/survey */
            answers: components["schemas"]["SurveyAnswers"];
            contact?: components["schemas"]["GuestContact"];
            /**
             * @description Where the link came from (?ref=)
             * @example tiktok
             */
            source?: string;
            /** @description true when the person has reached the end */
            done?: boolean;
            /** @description A box people never see. Leave it empty. */
            website?: string;
        };
        GuestSaveResponse: {
            /** Format: uuid */
            guestId: string;
            /** @enum {string} */
            status: "started" | "done";
        };
        UsersBlock: {
            total: number;
            newInWindow: number;
            /** @description People who logged at least one entry in the window */
            activeInWindow: number;
            /** @description People with a verified WhatsApp number */
            whatsappLinked: number;
        };
        SourceRow: {
            /**
             * @description "direct" when the link carried no ref
             * @example tiktok
             */
            source: string;
            signups: number;
            /** @description Of those, how many have logged at least one entry */
            activated: number;
        };
        DayRow: {
            /** @example 2026-11-17 */
            date: string;
            count: number;
        };
        SignupsBlock: {
            bySource: components["schemas"]["SourceRow"][];
            /** @description Oldest first, with a row for every day */
            perDay: components["schemas"]["DayRow"][];
        };
        OverviewResponse: {
            windowDays: number;
            /** Format: date-time */
            generatedAt: string;
            users: components["schemas"]["UsersBlock"];
            signups: components["schemas"]["SignupsBlock"];
        };
        RespondentsBlock: {
            total: number;
            done: number;
            members: number;
            guests: number;
        };
        EaseBlock: {
            counts: {
                [key: string]: number;
            };
            average: number | null;
        };
        QuestionsBlock: {
            logHow: {
                [key: string]: number;
            };
            ease: components["schemas"]["EaseBlock"];
            features: {
                [key: string]: number;
            };
            whatsapp: {
                [key: string]: number;
            };
            whatsappIssues: {
                [key: string]: number;
            };
            seeMoney: {
                [key: string]: number;
            };
            disappointed: {
                [key: string]: number;
            };
        };
        PmfBlock: {
            answered: number;
            very: number;
            somewhat: number;
            not: number;
            /** @description Percent who would be very disappointed, one decimal */
            veryPercent: number | null;
        };
        SurveySourceRow: {
            source: string;
            total: number;
            done: number;
        };
        StatsBlock: {
            respondents: components["schemas"]["RespondentsBlock"];
            questions: components["schemas"]["QuestionsBlock"];
            pmf: components["schemas"]["PmfBlock"];
            bySource: components["schemas"]["SurveySourceRow"][];
        };
        SurveyStatsResponse: {
            /** @example founder-2026-11 */
            survey: string;
            stats: components["schemas"]["StatsBlock"];
        };
        ResponseItem: {
            /** @enum {string} */
            kind: "member" | "guest";
            id: string;
            name: string | null;
            email: string | null;
            source: string | null;
            completed: boolean;
            /** Format: date-time */
            updatedAt: string;
            answers: components["schemas"]["SurveyAnswers"];
        };
        ResponsesResponse: {
            /** @description How many match, before limit and offset */
            total: number;
            items: components["schemas"]["ResponseItem"][];
        };
        PendingLinkResponse: {
            /**
             * @description Send "LINK" and this code from the WhatsApp number you want to use
             * @example K7M4QX
             */
            code: string;
            /** Format: date-time */
            expiresAt: string;
            /** @description Opens WhatsApp with the message already written */
            openUrl: string;
        };
        WhatsAppLinkResponse: {
            /** @description False until the WhatsApp number and keys are set up on the server */
            available: boolean;
            /** @description Has the person agreed to WhatsApp messages (PUT /v1/me/consents/WHATSAPP_MESSAGING) */
            consent: boolean;
            linked: boolean;
            /**
             * @description Enough to recognise your own number, not to read it out
             * @example +234 ••• 5678
             */
            phoneMasked: string | null;
            /** @description A code waiting to be sent from WhatsApp. Null once linked or after it expires */
            pending?: components["schemas"]["PendingLinkResponse"] | null;
        };
        StatementRequestBody: {
            /** @enum {string} */
            period: "THIS_WEEK" | "LAST_WEEK" | "THIS_MONTH" | "LAST_MONTH" | "CUSTOM";
            /**
             * @description CUSTOM only: the first day
             * @example 2026-11-01
             */
            from?: string;
            /**
             * @description CUSTOM only: the last day
             * @example 2026-11-15
             */
            to?: string;
        };
        StatementResponse: {
            /** @description false when there was nothing in the period, so nothing was sent */
            sent: boolean;
            /** @description The days covered, in words */
            period: string;
            entries: number;
            /** @description Whole kobo */
            spentKobo: number;
            /** @description Whole kobo */
            receivedKobo: number;
            /** @example a***@gmail.com */
            emailedTo: string | null;
        };
        BusinessStatementResponse: {
            /** @description false when the business had nothing in the period, so nothing was sent */
            sent: boolean;
            /** @description The days covered, in words */
            period: string;
            entries: number;
            /** @description Whole kobo */
            salesKobo: number;
            /** @description Whole kobo: cost of goods and operating costs together */
            costsKobo: number;
            /** @description Whole kobo; below zero when costs were higher than sales */
            netProfitKobo: number;
            /** @description Whole percent of sales; null with no sales */
            marginPercent: number | null;
            /** @example a***@gmail.com */
            emailedTo: string | null;
        };
        AppVersionResponse: {
            /** @enum {string} */
            platform: "android";
            /**
             * @description Older than this: block with "Update required" (never touch unsent entries)
             * @example 1.0.0
             */
            minimumVersion: string;
            /**
             * @description Older than this: a soft "Update available"
             * @example 1.2.0
             */
            latestVersion: string;
            /** @example https://play.google.com/store/apps/details?id=ng.com.pennyplan.app */
            storeUrl: string;
            /**
             * @description What the asking app should do; null when `current` was not sent
             * @enum {string|null}
             */
            update: "none" | "available" | "required" | null;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    UsersController_me: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MeResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    PrivacyController_deleteMe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeleteAccountRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeleteAccountResponse"];
                };
            };
            /** @description The confirmation text was not exact */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    UsersController_update: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMeRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MeResponse"];
                };
            };
            /** @description Unknown field or invalid value */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    EntriesController_list: {
        parameters: {
            query?: {
                /** @description Search in the note and counterparty */
                q?: unknown;
                accountId?: unknown;
                categoryId?: unknown;
                type?: "EXPENSE" | "INCOME";
                /** @description ISO date-time; entries on or before */
                to?: unknown;
                /** @description ISO date-time; entries on or after */
                from?: unknown;
                cursor?: unknown;
                /** @description 1 to 100, default 50 */
                limit?: unknown;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EntryPage"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    EntriesController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateEntryRequest"];
            };
        };
        responses: {
            /** @description An entry with this id already existed; returned unchanged */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EntryResponse"];
                };
            };
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EntryResponse"];
                };
            };
            /** @description Invalid amount, date, category or account */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    EntriesController_changes: {
        parameters: {
            query?: {
                /** @description 1 to 100, default 100 */
                limit?: unknown;
                cursor?: unknown;
                /** @description ISO date-time; changes on or after */
                since?: unknown;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EntryPage"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    EntriesController_sync: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SyncRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SyncResponse"];
                };
            };
            /** @description The batch itself is malformed (empty or too large) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    EntriesController_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EntryResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    EntriesController_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    EntriesController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateEntryRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EntryResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    AccountsController_list: {
        parameters: {
            query?: {
                includeArchived?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccountResponse"][];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    AccountsController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateAccountRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccountResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description You already have an account with that name */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    AccountsController_archive: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    AccountsController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateAccountRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccountResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    CategoriesController_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryResponse"][];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    CategoriesController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateCategoryRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    CategoriesController_archive: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not yours, or a built-in */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    CategoriesController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateCategoryRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not yours, or a built-in */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    DebtsController_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DebtListResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    DebtsController_sync: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DebtSyncRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DebtSyncResponse"];
                };
            };
            /** @description The batch itself is malformed (empty or too large) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    BusinessController_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BusinessResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Business mode is not turned on for this person (`details.reason` is `NOT_TURNED_ON`, so the app can offer to turn it on), or not available on this server yet (no reason: the app shows nothing) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    BusinessController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateBusinessRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BusinessResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Business mode is not turned on for this person (`details.reason` is `NOT_TURNED_ON`, so the app can offer to turn it on), or not available on this server yet (no reason: the app shows nothing) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Business mode is already on */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    BusinessController_update: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateBusinessRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BusinessResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Business mode is not turned on for this person (`details.reason` is `NOT_TURNED_ON`, so the app can offer to turn it on), or not available on this server yet (no reason: the app shows nothing) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    BusinessController_summary: {
        parameters: {
            query?: {
                to?: unknown;
                from?: unknown;
                /** @description One of THIS_WEEK, LAST_WEEK, THIS_MONTH, LAST_MONTH; or send from and to (calendar days, at most a year). Neither means this month */
                period?: "THIS_WEEK" | "LAST_WEEK" | "THIS_MONTH" | "LAST_MONTH";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BusinessSummaryResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Business mode is not turned on for this person (`details.reason` is `NOT_TURNED_ON`, so the app can offer to turn it on), or not available on this server yet (no reason: the app shows nothing) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    BusinessController_entries: {
        parameters: {
            query?: {
                /** @description nextCursor from the previous page */
                cursor?: unknown;
                /** @description 1 to 100 */
                limit?: unknown;
                kind?: "SALE" | "COST" | "CAPITAL_IN" | "OWNER_DRAW";
                to?: unknown;
                from?: unknown;
                /** @description One of THIS_WEEK, LAST_WEEK, THIS_MONTH, LAST_MONTH; or send from and to (calendar days, at most a year). Neither means this month */
                period?: "THIS_WEEK" | "LAST_WEEK" | "THIS_MONTH" | "LAST_MONTH";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EntryPage"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Business mode is not turned on for this person (`details.reason` is `NOT_TURNED_ON`, so the app can offer to turn it on), or not available on this server yet (no reason: the app shows nothing) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    AssistantController_ask: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AskRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AskResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The person has not agreed to AI processing (`details.reason` is CONSENT_REQUIRED) */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Today's limit is reached (`details.reason` is QUOTA_REACHED) */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The AI helper could not be reached (`details.reason` is AI_UNAVAILABLE) */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description AI is not switched on (`details.reason` is AI_NOT_CONFIGURED) */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    BudgetsController_safeToSpend: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SafeToSpendResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    BudgetsController_history: {
        parameters: {
            query: {
                /** @description Leave out for all spending */
                categoryId?: unknown;
                /** @description How many finished periods. Default 4, at most 12 */
                periods?: unknown;
                period: "WEEK" | "MONTH";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetHistoryResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    BudgetsController_activity: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetActivityResponse"][];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    BudgetsController_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetResponse"][];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    BudgetsController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateBudgetRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description You already have a budget for that category and period */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    BudgetsController_archive: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    BudgetsController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateBudgetRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    HabitsController_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HabitsResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    HabitsController_noSpend: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HabitsResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    RecapController_latest: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WrapsResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    RecapController_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                period: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MonthlyWrapResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No wrap for that month */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    RecapController_refresh: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                period: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MonthlyWrapResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    RecapController_dismiss: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                period: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    RecapController_share: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                period: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WrapShareResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No wrap for that month */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    RecapController_stopSharing: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                period: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    PublicWrapController_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                token: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SharedWrapResponse"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    CaptureController_text: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CaptureTextRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CaptureResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    CaptureController_voice: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    audio: string;
                };
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CaptureResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The person has not agreed to AI processing (`details.reason` is CONSENT_REQUIRED) */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Nothing could be heard (`details.reason` is NOTHING_HEARD) */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Today's limit is reached (`details.reason` is QUOTA_REACHED) */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    CaptureController_receipt: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    image: string;
                };
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CaptureResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The person has not agreed to AI processing (`details.reason` is CONSENT_REQUIRED) */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description This photo was already turned into an entry (`details.reason` is DUPLICATE_RECEIPT) */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No total could be read (`details.reason` is RECEIPT_UNREADABLE) */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Today's limit is reached (`details.reason` is QUOTA_REACHED) */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    CaptureController_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CaptureResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    CaptureController_confirm: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConfirmCaptureRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConfirmCaptureResponse"];
                };
            };
            /** @description Unknown entry */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Already confirmed with a different entry */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    InsightsController_summary: {
        parameters: {
            query?: {
                /** @description Default: week */
                period?: "today" | "week" | "month" | "last_week" | "last_month";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SummaryResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    InsightsController_weekly: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WeeklyDigestResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    InsightsController_weekdayPattern: {
        parameters: {
            query: {
                /** @description Spending only */
                categoryId?: unknown;
                /** @description Default 6, at most 12 */
                weeks?: unknown;
                type: "EXPENSE" | "INCOME";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WeekdayPatternResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    NotificationsController_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PrefResponse"][];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    NotificationsController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                type: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdatePrefRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PrefResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    NotificationsController_subscribe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PushSubscribeRequest"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    NotificationsController_unsubscribe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PushUnsubscribeRequest"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    PushDevicesController_register: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RegisterDeviceRequest"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    PushDevicesController_unregister: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UnregisterDeviceRequest"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    NotificationTestController_send: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotificationTestResponse"];
                };
            };
            /** @description A test was sent a moment ago */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    NoticesController_status: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NoticeStatusResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin may do this */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    NoticesController_test: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NoticeTestResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin may do this */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Email is not set up, or you have no address */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    NoticesController_send: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NoticeSendRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NoticeStatusResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin may do this */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Already sent, email off, or too close to the date it applies */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    NoticesController_stop: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NoticeStatusResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin may do this */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    PrivacyController_consents: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConsentResponse"][];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    PrivacyController_setConsent: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                purpose: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetConsentRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConsentResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    PrivacyController_export: {
        parameters: {
            query?: {
                format?: "json" | "csv";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A file download */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                    "text/csv": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    SurveyController_mine: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyResponseBody"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    SurveyController_save: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SaveSurveyRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyResponseBody"];
                };
            };
            /** @description An answer that is not one of the choices, or a text that is too long */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    PublicSurveyController_save: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GuestSaveRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GuestSaveResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Too many answers from one place; try again later */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    AdminController_overview: {
        parameters: {
            query?: {
                /** @description Window in days, 1 to 365 (default 30) */
                days?: unknown;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OverviewResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin may read this */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    AdminController_survey: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyStatsResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin may read this */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    AdminController_responses: {
        parameters: {
            query?: {
                /** @description true: only people who wrote something */
                onlyWithText?: unknown;
                source?: unknown;
                offset?: unknown;
                limit?: unknown;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ResponsesResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin may read this */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    WhatsAppController_status: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WhatsAppLinkResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    WhatsAppController_start: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WhatsAppLinkResponse"];
                };
            };
            /** @description You have not agreed to WhatsApp messages yet */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description A number is already linked */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Logging by WhatsApp is not switched on yet */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    WhatsAppController_unlink: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing, invalid or expired token */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    StatementController_request: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StatementRequestBody"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StatementResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    BusinessStatementController_request: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StatementRequestBody"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BusinessStatementResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Business mode is not turned on for this person, or not available on this server yet */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    HealthController_live: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The service is running. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    HealthController_ready: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The service and its database are reachable. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AppVersionController_version: {
        parameters: {
            query: {
                current?: unknown;
                platform: "android";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AppVersionResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
}
