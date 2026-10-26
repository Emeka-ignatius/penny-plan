import { homeCopyEnglish } from "../../messages/copy";
import type { Area, Manual } from "../copy";

/** "{n, one {# day} other {# days}}": the plural lives in the line itself, so each language writes its own. */
const days = (name: string) => `{${name}, one {# day} other {# days}}`;
const entries = (name: string) => `{${name}, one {# entry} other {# entries}}`;

/** A function that only picks the plural of one number: one line, the same blanks as the old function's arguments. */
const same = (key: string, template: string, ...names: string[]): Manual => ({
  keys: { [key]: template },
  fn: (t, ...args: never[]) => t(key, Object.fromEntries(names.map((name, i) => [name, args[i] as unknown as string | number]))),
});

/** A line that differs for a weekly and a monthly budget: two lines, one per period. */
const byPeriod = (key: string, week: string, month: string): Manual => ({
  keys: { [`${key}Week`]: week, [`${key}Month`]: month },
  fn: (t, period: "WEEK" | "MONTH") => t(period === "WEEK" ? `${key}Week` : `${key}Month`),
});

/**
 * The words of Home, Activity, Budgets, Insights and the shared screens: everything `homeCopy` held. Its functions that choose
 * between wordings (a plural, a missing name) are written out here with the plural inside the line, so a language that
 * handles "one day / two days" differently can say so in its own file.
 */
export const homeArea: Area<typeof homeCopyEnglish> = {
  name: "home",
  source: homeCopyEnglish,
  // the example phrases are what to type (the entry reader knows them as they are), so they are not translated
  skip: ["pennyExamples"],
  manual: {
    hello: {
      keys: { hello: "Hello, {name}", helloNoName: "Hello" },
      fn: (t, name: string | null) => (name ? t("hello", { name: name.split(" ")[0] }) : t("helloNoName")),
    },
    leftThisPeriod: byPeriod("leftThisPeriod", "Left this week", "Left this month"),
    budgetLimitLabel: byPeriod("budgetLimitLabel", "Limit for the week (₦)", "Limit for the month (₦)"),
    budgetSetOverall: byPeriod("budgetSetOverall", "Set a weekly limit", "Set a monthly limit"),
    budgetNoneThisPeriod: byPeriod("budgetNoneThisPeriod", "No weekly budgets yet.", "No monthly budgets yet."),
    budgetHistoryTitle: byPeriod("budgetHistoryTitle", "How your last weeks went", "How your last months went"),
    budgetHistoryLine: {
      keys: { budgetHistoryLineWeek: "You stayed within your limit in {under} of the last {of} weeks.", budgetHistoryLineMonth: "You stayed within your limit in {under} of the last {of} months." },
      fn: (t, under: number, of: number, period: "WEEK" | "MONTH") => t(period === "WEEK" ? "budgetHistoryLineWeek" : "budgetHistoryLineMonth", { under, of }),
    },
    budgetHistoryUnspent: {
      keys: { budgetHistoryUnspentWeek: "{amount} was left under your limit across these weeks.", budgetHistoryUnspentMonth: "{amount} was left under your limit across these months." },
      fn: (t, amount: string, period: "WEEK" | "MONTH") => t(period === "WEEK" ? "budgetHistoryUnspentWeek" : "budgetHistoryUnspentMonth", { amount }),
    },
    waitingToSend: same("waitingToSend", `${entries("n").replace("# entry}", "# entry is}").replace("# entries}", "# entries are}")} saved on your phone, waiting to send`, "n"),
    needLook: same("needLook", `${entries("n").replace("# entry}", "# entry needs}").replace("# entries}", "# entries need}")} a look`, "n"),
    otherPersonBody: {
      keys: {
        otherPersonBody: `This phone still holds ${entries("n")} from another account that {n, one {hasn't} other {haven't}} been sent. Sign out to keep {n, one {it} other {them}} safe, or clear them to start fresh.`,
        otherPersonBodyNone: "This phone holds entries from another account. Sign out, or clear them to start fresh.",
      },
      fn: (t, n: number) => (n > 0 ? t("otherPersonBody", { n }) : t("otherPersonBodyNone")),
    },
    leftFor: {
      keys: { leftForWeek: `{amount} left for the week · ${days("days")} to go`, leftForMonth: `{amount} left for the month · ${days("days")} to go` },
      fn: (t, amount: string, period: "WEEK" | "MONTH", numberOfDays: number) => t(period === "WEEK" ? "leftForWeek" : "leftForMonth", { amount, days: numberOfDays }),
    },
    streakLine: {
      keys: { streakStart: "Log something today to start your streak", streakDays: `${days("days")} logged in a row` },
      fn: (t, numberOfDays: number) => (numberOfDays <= 0 ? t("streakStart") : t("streakDays", { days: numberOfDays })),
    },
    weekMore: same("weekMore", "{n, one {# more day} other {# more days}} to reach this week's goal", "n"),
    showing: {
      keys: { showingAll: entries("shown"), showingSome: "Showing {shown} of {total}" },
      fn: (t, shown: number, total: number) => (shown === total ? t("showingAll", { shown }) : t("showingSome", { shown, total })),
    },
    entryCount: same("entryCount", entries("n"), "n"),
    kpiSafeHint: same("kpiSafeHint", `${days("days")} left · {perDay} a day`, "days", "perDay"),
    pacingLine: same("pacingLine", `You spent {spent} across ${entries("entries")}. {names} made up {percent}% of it.`, "spent", "entries", "names", "percent"),
    spentOnlyLine: same("spentOnlyLine", `You spent {spent} across ${entries("entries")}.`, "spent", "entries"),
    chargesLine: same("chargesLine", `You paid {amount} in POS and bank charges across ${entries("count")} {when}.`, "amount", "count", "when"),
    shareText: {
      keys: { shareTextTop: "{headline}. Most of my spending went on {topCategory}.", shareText: "{headline}." },
      fn: (t, headline: string, topCategory: string | null) => (topCategory ? t("shareTextTop", { headline, topCategory }) : t("shareText", { headline })),
    },
    andJoin: {
      keys: { andJoin: "{head} and {last}" },
      fn: (t, names: string[]) => (names.length <= 1 ? (names[0] ?? "") : t("andJoin", { head: names.slice(0, -1).join(", "), last: names[names.length - 1] })),
    },
    askCategoryTotal: same("askCategoryTotal", `You spent {amount} on {category} {when}, across ${entries("count")}.`, "amount", "category", "when", "count"),
    askSpent: same("askSpent", `You spent {amount} {when}, across ${entries("count")}.`, "amount", "when", "count"),
    habitsCount: same("habitsCount", "{n, one {# thing} other {# things}} to look at", "n"),
    habitAhead: same("habitAhead", `You're a bit ahead of pace on your limit. {left} is left for ${days("days")}.`, "left", "days"),
    budgetLeftLine: same("budgetLeftLine", `{amount} left · ${days("days")} to go`, "amount", "days"),
    budgetPerDay: same("budgetPerDay", `About {amount} a day for ${days("days")}`, "amount", "days"),
    budgetTipNear: same("budgetTipNear", `{name} is {pct}% used with ${days("days")} to go. About {perDay} a day keeps you inside it.`, "name", "pct", "perDay", "days"),
    budgetDaysToGo: same("budgetDaysToGo", `${days("days")} to go`, "days"),
    budgetHistoryBar: {
      keys: { budgetHistoryBar: "{when}: {percent}% of {limit} used", budgetHistoryBarNone: "{when}: no limit then" },
      fn: (t, when: string, percent: number | null, limit: string) => (percent === null ? t("budgetHistoryBarNone", { when }) : t("budgetHistoryBar", { when, percent, limit })),
    },
    budgetEntriesCount: same("budgetEntriesCount", `${entries("n")} logged`, "n"),
    budgetTipWeekday: {
      keys: { budgetTipWeekday: "You usually spend about {amount} on {day}s. You have {left} left.", budgetTipWeekdayOn: "You usually spend about {amount} on {day}s on {name}. You have {left} left." },
      fn: (t, name: string | null, amount: string, day: string, left: string) => (name ? t("budgetTipWeekdayOn", { name, amount, day, left }) : t("budgetTipWeekday", { amount, day, left })),
    },
    budgetBadge: same("budgetBadge", `{today} · ${days("days")} to go`, "today", "days"),
  },
};
