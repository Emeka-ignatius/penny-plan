"use client";

import { Button } from "@/components/ui/button";
import { useCopy } from "@/app/app/_lib/use-t";
import { businessArea } from "@/lib/i18n/areas/business";
import { formatNaira } from "@/lib/money";
import type { LocalEntry } from "@/lib/offline-sync/db";

/**
 * What the entry sheet shows for the personal side of a business withdrawal: the money received, and why it cannot be changed here.
 * It is the business's to change (the API refuses an edit or a delete of it), so there is no form and no delete button, only a way out.
 * Loaded on its own, only when such an entry is opened.
 */
export default function DrawTwinView({ entry, onClose }: { entry: LocalEntry; onClose: () => void }) {
  const b = useCopy(businessArea);
  return (
    <div className="space-y-4 pt-2">
      <p className="text-headline-md">{formatNaira(entry.amountKobo)}</p>
      {entry.note && <p className="text-body-md">{entry.note}</p>}
      <p className="rounded-pp-md bg-muted p-3 text-body-sm">{b.twinBody}</p>
      <Button size="app" type="button" variant="secondary" block onClick={onClose}>
        {b.twinClose}
      </Button>
    </div>
  );
}
