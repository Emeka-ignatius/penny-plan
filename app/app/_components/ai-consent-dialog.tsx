"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useApp } from "./app-provider";

/** The "Let Penny use AI?" question. Loaded only when it is about to be asked. */
export default function AiConsentDialog({ busy, onAllow, onDecline }: { busy: boolean; onAllow: () => void; onDecline: () => void }) {
  const { copy } = useApp();
  return (
    <Dialog open onOpenChange={(next) => !next && onDecline()}>
      <DialogContent className="max-w-[400px] rounded-pp-xl">
        <DialogHeader className="text-left">
          <DialogTitle className="text-headline-md">{copy.consentTitle}</DialogTitle>
          <DialogDescription className="text-body-md">{copy.consentBody}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:flex-col sm:space-x-0">
          <Button type="button" size="app" block loading={busy} onClick={onAllow}>
            {copy.consentAllow}
          </Button>
          <Button type="button" variant="ghost" size="app" block onClick={onDecline} disabled={busy}>
            {copy.consentNotNow}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
