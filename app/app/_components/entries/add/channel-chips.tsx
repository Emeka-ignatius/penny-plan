"use client";

import { cn } from "@/lib/utils";
import { selectedChipClass } from "@/lib/theme/selected";
import type { AccountInfo } from "@/lib/queries/accounts";
import { useSettingsCopy } from "../../../settings/_components/parts";

interface Props {
  accounts: AccountInfo[];
  selectedId: string | null;
  /** null when the chosen one is tapped again (no channel) */
  onPick: (id: string | null) => void;
}

/** Where the money came from or went, one tap. Shows nothing until the person has added somewhere (Settings). */
export function ChannelChips({ accounts, selectedId, onPick }: Props) {
  const t = useSettingsCopy();
  if (accounts.length === 0) return null;
  return (
    <section aria-labelledby="add-channel" className="space-y-2">
      <h3 id="add-channel" className="text-label-md">
        {t.channelsTitle}
      </h3>
      <div role="group" aria-labelledby="add-channel" className="flex flex-wrap gap-2">
        {accounts.map((a) => {
          const selected = a.id === selectedId;
          return (
            <button key={a.id} type="button" aria-pressed={selected} onClick={() => onPick(selected ? null : a.id)} className={cn("pp-motion flex h-12 items-center rounded-full px-4 text-label-md dark:border dark:border-pp-outline transition duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand", selected ? selectedChipClass : "bg-muted")}>
              {a.name}
            </button>
          );
        })}
      </div>
    </section>
  );
}
