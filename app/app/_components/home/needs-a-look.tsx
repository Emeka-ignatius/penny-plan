"use client";

import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/app/app/_components/app-provider";
import { editEntry, removeEntry } from "@/lib/offline-sync/outbox";
import { formatNaira } from "@/lib/money";
import { friendlyError } from "@/lib/messages/messages";

/** Entries the server could not take. They stay here, never dropped, until the person sends them again or removes them. */
export function NeedsALook() {
  const { copy, lang, diary, rejected, syncAndRefresh } = useApp();
  if (rejected.length === 0) return null;
  return (
    <section aria-labelledby="look-title" className="rounded-pp-lg border border-pp-warning bg-pp-warning-container p-4">
      <h2 id="look-title" className="flex items-center gap-2 text-label-lg">
        <TriangleAlert aria-hidden size={20} strokeWidth={1.75} className="text-pp-warning" />
        {copy.needLook(rejected.length)}
      </h2>
      <ul className="mt-3 space-y-4">
        {rejected.map((item) => {
          const message = friendlyError(item.error ?? { code: "BAD_REQUEST" }, lang);
          return (
            <li key={item.seq} className="space-y-2">
              <p className="text-body-md">
                <span className="pp-num font-semibold">{formatNaira(item.payload.amountKobo)}</span> · {message.body}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button size="app"
                  variant="tonal"
                  onClick={async () => {
                    await editEntry(diary.db, item.entryId, {});
                    await diary.refresh();
                    void syncAndRefresh();
                  }}
                >
                  {copy.tryAgain}
                </Button>
                <Button size="app"
                  variant="ghost"
                  className="h-12"
                  onClick={async () => {
                    await removeEntry(diary.db, item.entryId);
                    await diary.refresh();
                    void syncAndRefresh();
                  }}
                >
                  {copy.delete}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
