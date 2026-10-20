"use client";

import { FileDown, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { friendlyError } from "@/lib/messages/messages";
import { useConsents, useSetConsent, type ConsentPurpose } from "@/lib/queries/consents";
import { deleteMyAccount, downloadEntriesCsv, downloadFullCopy } from "@/lib/queries/privacy";
import { clearLocalData } from "@/lib/offline-sync/owner";
import { useApp } from "../../_components/app-provider";
import { saveFile } from "../../_lib/save-file";
import { DELETE_PHRASE, phraseMatches } from "../_lib/settings";
import { PageHeader, ReadProblem, SwitchRow, useSettingsCopy } from "./parts";

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" }) : "");

/**
 * The person's choices about their data, in their hands: what they agreed to (and can change), a copy of everything we
 * hold, and a way to delete it all. Deleting needs the exact words typed, and says what will be lost, including entries
 * that have not been sent yet.
 */
export function PrivacyScreen() {
  const t = useSettingsCopy();
  const { copy, lang, diary } = useApp();
  const consents = useConsents();
  const setConsent = useSetConsent();
  const [shown, setShown] = useState<Partial<Record<ConsentPurpose, boolean>>>({});
  const [busyFile, setBusyFile] = useState<"entries" | "all" | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [typed, setTyped] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);

  const failed = (error: unknown) => {
    const message = friendlyError(error, lang);
    toast(message.title, { description: message.body });
  };

  async function choose(purpose: ConsentPurpose, granted: boolean) {
    setShown((s) => ({ ...s, [purpose]: granted }));
    try {
      await setConsent.mutateAsync({ purpose, granted });
    } catch (error) {
      failed(error);
    } finally {
      setShown((s) => {
        const { [purpose]: _gone, ...rest } = s;
        return rest;
      });
    }
  }

  async function download(kind: "entries" | "all") {
    setBusyFile(kind);
    try {
      const { blob, filename } = await (kind === "entries" ? downloadEntriesCsv() : downloadFullCopy());
      saveFile(blob, filename);
      toast(t.downloadReady, { duration: 3000 });
    } catch (error) {
      failed(error);
    } finally {
      setBusyFile(null);
    }
  }

  async function deleteEverything() {
    if (!phraseMatches(typed) || deleteBusy) return;
    setDeleteBusy(true);
    try {
      await deleteMyAccount(DELETE_PHRASE);
      await clearLocalData(diary.db); // nothing of theirs stays on this phone either
      toast(t.deleteDone);
      window.location.assign("/auth/logout");
    } catch (error) {
      failed(error);
      setDeleteBusy(false);
    }
  }

  if (consents.isPending) return <Skeleton aria-busy="true" aria-label="Loading" className="h-96 rounded-pp-lg" />;
  if (consents.isError) return <ReadProblem error={consents.error} onRetry={() => void consents.refetch()} retrying={consents.isFetching} />;

  const of = (purpose: ConsentPurpose) => consents.data.find((c) => c.purpose === purpose);
  const granted = (purpose: ConsentPurpose) => shown[purpose] ?? of(purpose)?.granted ?? false;
  const terms = of("TERMS");
  const privacy = of("PRIVACY");

  return (
    <main className="space-y-5">
      <PageHeader title={t.privacyTitle} intro={copy.trustLine} />

      <section aria-labelledby="priv-choices" className="space-y-2">
        <h2 id="priv-choices" className="text-overline uppercase text-pp-ink-muted">
          {t.choicesTitle}
        </h2>
        <Card className="divide-y divide-pp-outline overflow-hidden rounded-pp-lg p-0 shadow-none">
          <SwitchRow id="consent-ai" title={t.aiLabel} hint={t.aiHint} checked={granted("AI_PROCESSING")} onChange={(on) => void choose("AI_PROCESSING", on)} />
          <SwitchRow id="consent-marketing" title={t.marketingLabel} hint={t.marketingHint} checked={granted("MARKETING")} onChange={(on) => void choose("MARKETING", on)} />
          <div className="space-y-1 px-4 py-3 text-body-sm text-pp-ink-muted">
            <p>{terms?.recorded && terms.granted ? t.agreedTerms(when(terms.at)) : t.notAgreedYet}</p>
            <p>{privacy?.recorded && privacy.granted ? t.agreedPrivacy(when(privacy.at)) : t.notAgreedYet}</p>
          </div>
        </Card>
      </section>

      <section aria-labelledby="priv-data" className="space-y-2">
        <h2 id="priv-data" className="text-overline uppercase text-pp-ink-muted">
          {t.yourDataTitle}
        </h2>
        <Card className="divide-y divide-pp-outline overflow-hidden rounded-pp-lg p-0 shadow-none">
          {(
            [
              ["entries", t.downloadEntries, t.downloadEntriesHint],
              ["all", t.downloadAll, t.downloadAllHint],
            ] as const
          ).map(([kind, title, hint]) => (
            <div key={kind} className="flex items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block text-body-md font-semibold">{title}</span>
                <span className="block text-body-sm text-pp-ink-muted">{hint}</span>
              </span>
              <Button type="button" variant="outline" className="h-12 shrink-0 gap-2" loading={busyFile === kind} disabled={busyFile !== null} onClick={() => void download(kind)}>
                <FileDown aria-hidden strokeWidth={1.75} />
                <span className="sr-only">{title}</span>
              </Button>
            </div>
          ))}
        </Card>
      </section>

      <section aria-labelledby="priv-delete" className="space-y-2">
        <h2 id="priv-delete" className="text-overline uppercase text-pp-ink-muted">
          {t.deleteTitle}
        </h2>
        <Card className="space-y-3 rounded-pp-lg border-pp-error/40 p-4 shadow-none">
          <p className="text-body-md text-pp-ink-muted">{t.deleteHint}</p>
          <Button type="button" size="app" variant="outline" block className="gap-2 border-pp-error text-pp-error hover:bg-pp-error-container hover:text-pp-error" onClick={() => setDeleting(true)}>
            <Trash2 aria-hidden strokeWidth={1.75} />
            {t.deleteTitle}
          </Button>
        </Card>
      </section>

      <Dialog
        open={deleting}
        onOpenChange={(o) => {
          if (deleteBusy) return;
          setDeleting(o);
          if (!o) setTyped("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.deleteDialogTitle}</DialogTitle>
            <DialogDescription>{t.deleteDialogBody}</DialogDescription>
          </DialogHeader>
          {diary.counts.pending > 0 && (
            <p role="status" className="rounded-pp-md bg-pp-warning-container p-3 text-body-sm">
              {t.deleteWaiting(diary.counts.pending)}
            </p>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="delete-phrase" className="text-label-md">
              {t.deleteTypeLabel(DELETE_PHRASE)}
            </Label>
            <Input id="delete-phrase" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} className="h-[52px] rounded-lg px-[14px] text-base" />
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" size="app" variant="secondary" disabled={deleteBusy} onClick={() => setDeleting(false)}>
              {t.deleteKeep}
            </Button>
            <Button type="button" size="app" variant="destructive" loading={deleteBusy} disabled={!phraseMatches(typed)} onClick={() => void deleteEverything()}>
              {deleteBusy ? t.deleteBusy : t.deleteButton}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
