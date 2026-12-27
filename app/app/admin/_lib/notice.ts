import { adminCopy } from "@/lib/messages/admin-copy";
import { ApiProblem } from "@/lib/query/api";

/** "2027-02-01" as "1 February 2027". */
export const longDate = (day: string): string => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

/** About how many days the rest will take at this pace. */
export const noticeDays = (left: number, perDay: number): number => Math.max(1, Math.ceil(left / Math.max(1, perDay)));

/** What to say when a button did not go through. The API's own words are used where it gave a reason. */
export function noticeProblem(problem: unknown): string {
  if (problem instanceof ApiProblem && !problem.offline && (problem.status === 409 || problem.status === 429) && problem.message) return problem.message;
  return adminCopy.notice.unsure;
}
