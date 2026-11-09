import { debtsCopy } from "../../messages/debts-copy";
import type { Area, Manual } from "../copy";

/** A function that only picks the plural of one number: one line, with the plural inside it, so each language writes its own. */
const plural = (key: string, template: string, name: string): Manual => ({
  keys: { [key]: template },
  fn: (t, n: number) => t(key, { [name]: n }),
});

/**
 * The words of My Debts. The two functions that choose between "one" and "many" are written out here, with the plural inside the
 * line, so a language that counts differently (Yoruba and Hausa put the number after the noun) says it its own way.
 */
export const debtsArea: Area<typeof debtsCopy> = {
  name: "debts",
  source: debtsCopy,
  manual: {
    peopleCount: plural("peopleCount", "{n, one {# person} other {# people}}", "n"),
    dueIn: plural("dueIn", "Due in {days, one {# day} other {# days}}", "days"),
  },
};
