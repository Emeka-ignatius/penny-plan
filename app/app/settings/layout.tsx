import type { ReactNode } from "react";

/**
 * Settings is a list and forms, so on a wide screen they stay in one readable column in the middle (rows and fields stretched
 * across 1100px are hard to follow). On a phone this changes nothing.
 */
export default function SettingsLayout({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full lg:max-w-2xl">{children}</div>;
}
