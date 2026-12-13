import type { MyBusiness } from "./my-business";

/** Which navigation is showing: the person's own money, or their business. */
export type NavSide = "personal" | "business";

const under = (pathname: string, root: string) => pathname === root || pathname.startsWith(`${root}/`);

/**
 * The navigation follows the side you are on. Business screens show the business navigation, so "Activity" there lists business
 * entries. Settings belongs to both, so it keeps whichever side you came from. Everywhere else is personal. A business that is turned
 * off (or was never turned on) has no side of its own; while the answer is still loading on a business screen, stay on business so
 * the bar does not flash.
 */
export function navSide(pathname: string, last: NavSide, status: MyBusiness["status"]): NavSide {
  if (under(pathname, "/app/business")) return status === "on" || status === "loading" ? "business" : "personal";
  if (under(pathname, "/app/settings")) return status === "on" ? last : "personal";
  return "personal";
}

/** The home of a section is active only on itself; the others also cover the pages below them. */
export const isNavActive = (pathname: string, href: string): boolean => (href === "/app" || href === "/app/business" ? pathname === href : under(pathname, href));
