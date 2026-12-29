"use client";

import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "../../app-provider";
import { dayKey, pickedLabel, type When } from "../../../_lib/add/when";

const chip = "pp-motion flex h-12 items-center justify-center gap-1.5 rounded-full px-4 text-label-md transition duration-150 active:scale-95 focus-within:ring-2 focus-within:ring-pp-brand dark:border dark:border-pp-outline";

/**
 * When it happened: Today, Yesterday, or a day picked from the phone's own calendar (never a day in the future).
 * The calendar is a real date box laid invisibly over the chip, so one tap opens it on every phone.
 */
export function WhenPicker({ when, onChange }: { when: When; onChange: (when: When) => void }) {
  const { copy } = useApp();
  const picked = when !== "today" && when !== "yesterday";

  return (
    <section aria-labelledby="add-when" className="space-y-2">
      <h3 id="add-when" className="text-label-md">
        {copy.whenLabel}
      </h3>
      <div role="group" aria-labelledby="add-when" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={when === "today"} onClick={() => onChange("today")} className={cn(chip, when === "today" ? "bg-primary text-primary-foreground dark:border-pp-selected-border" : "bg-muted")}>
          {copy.dateToday}
        </button>
        <button type="button" aria-pressed={when === "yesterday"} onClick={() => onChange("yesterday")} className={cn(chip, when === "yesterday" ? "bg-primary text-primary-foreground dark:border-pp-selected-border" : "bg-muted")}>
          {copy.dateYesterday}
        </button>
        <span className={cn(chip, "relative", picked ? "bg-primary text-primary-foreground dark:border-pp-selected-border" : "bg-muted")}>
          <CalendarDays aria-hidden size={18} strokeWidth={1.75} />
          {picked ? pickedLabel(when) : copy.dateChoose}
          <input type="date" aria-label={copy.dateChoose} max={dayKey(new Date())} value={picked ? when : ""} onChange={(e) => e.target.value && onChange(e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
        </span>
      </div>
    </section>
  );
}
