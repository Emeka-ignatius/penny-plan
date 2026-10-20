"use client";

import { Banknote, Handshake, Landmark, Plus, Smartphone, CircleEllipsis, type LucideIcon } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { friendlyError } from "@/lib/messages/messages";
import { formatNaira, parseNairaInput } from "@/lib/money";
import { useAccountActions, useAccounts, type AccountType } from "@/lib/queries/accounts";
import { useApp } from "../../_components/app-provider";
import { nameTaken, presetsLeft } from "../_lib/settings";
import { useSheetParam } from "../_lib/use-sheet-param";
import { ChoiceTile, PageHeader, ReadProblem, useSettingsCopy } from "./parts";

type Account = NonNullable<ReturnType<typeof useAccounts>["data"]>[number];

/** One icon per kind, used for nothing else (DESIGN.md icon map). */
const KIND_ICON: Record<AccountType, LucideIcon> = { BANK: Landmark, WALLET: Smartphone, CASH: Banknote, AJO: Handshake, OTHER: CircleEllipsis };
const KINDS: AccountType[] = ["BANK", "WALLET", "CASH", "AJO", "OTHER"];

/**
 * The places a person's money lives: banks, wallet apps, cash, ajo. They are labels, so an entry can say where money
 * came from or went. PennyPlan never connects to a bank and never reads a balance; the optional starting amount is
 * typed by the person. Common ones add with one tap.
 */
export function ChannelsScreen() {
  const t = useSettingsCopy();
  const { lang } = useApp();
  const accounts = useAccounts();
  const actions = useAccountActions();
  const sheet = useSheetParam("channel");
  const [removing, setRemoving] = useState<Account | null>(null);
  const [removeBusy, setRemoveBusy] = useState(false);

  const list = accounts.data ?? [];
  const failed = (error: unknown) => {
    const message = friendlyError(error, lang);
    toast(message.title, { description: message.body });
  };

  async function quickAdd(name: string, type: AccountType) {
    try {
      await actions.create.mutateAsync({ name, type });
      toast(t.channelAdded(name), { duration: 3000 });
    } catch (error) {
      failed(error);
    }
  }

  async function confirmRemove() {
    if (!removing) return;
    setRemoveBusy(true);
    try {
      await actions.remove.mutateAsync(removing.id);
      toast(t.channelRemoved(removing.name), { duration: 3000 });
      setRemoving(null);
    } catch (error) {
      failed(error);
    } finally {
      setRemoveBusy(false);
    }
  }

  if (accounts.isPending) return <Skeleton aria-busy="true" aria-label="Loading" className="h-96 rounded-pp-lg" />;
  if (accounts.isError) return <ReadProblem error={accounts.error} onRetry={() => void accounts.refetch()} retrying={accounts.isFetching} />;

  const left = presetsLeft(list);
  const editing = sheet.value && sheet.value !== "new" ? (list.find((a) => a.id === sheet.value) ?? null) : null;

  return (
    <main className="space-y-5">
      <PageHeader title={t.channelsTitle} intro={t.channelsIntro} />

      {list.length === 0 ? (
        <p className="rounded-pp-lg border border-dashed border-pp-outline-strong p-6 text-center text-body-md text-pp-ink-muted">{t.channelsEmpty}</p>
      ) : (
        <Card className="divide-y divide-pp-outline overflow-hidden rounded-pp-lg p-0 shadow-none">
          {list.map((a) => {
            const Icon = KIND_ICON[a.type];
            return (
              <button key={a.id} type="button" onClick={() => sheet.open(a.id)} className="flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pp-brand">
                <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-pp-md bg-pp-sunken text-pp-ink-muted">
                  <Icon size={22} strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body-md font-semibold">{a.name}</span>
                  <span className="block text-body-sm text-pp-ink-muted">{t.channelKinds[a.type]}</span>
                </span>
                {a.openingBalanceKobo !== null && <span className="pp-num shrink-0 text-body-sm text-pp-ink-muted">{formatNaira(a.openingBalanceKobo)}</span>}
              </button>
            );
          })}
        </Card>
      )}

      {left.length > 0 && (
        <section aria-labelledby="channels-quick" className="space-y-2">
          <h2 id="channels-quick" className="text-label-md">
            {t.channelsQuickLabel}
          </h2>
          <div className="flex flex-wrap gap-2">
            {left.map((p) => (
              <Button key={p.name} type="button" variant="ghost" disabled={actions.create.isPending} onClick={() => void quickAdd(p.name, p.type)} className="h-12 gap-1.5 rounded-full bg-muted px-4 text-label-md">
                <Plus aria-hidden size={16} strokeWidth={2} />
                {p.name}
              </Button>
            ))}
          </div>
        </section>
      )}

      <Button type="button" size="app" block onClick={() => sheet.open("new")} className="gap-2">
        <Plus aria-hidden strokeWidth={2} />
        {t.channelsAddOwn}
      </Button>

      <ChannelSheet
        target={sheet.value}
        editing={editing}
        list={list}
        onClose={sheet.close}
        onRemove={(account) => {
          sheet.close(); // close the sheet first, then ask (a dialog never sits on top of a sheet)
          setRemoving(account);
        }}
      />

      <Dialog open={!!removing} onOpenChange={(o) => !o && !removeBusy && setRemoving(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{removing ? t.channelRemoveTitle(removing.name) : ""}</DialogTitle>
            <DialogDescription>{t.channelRemoveBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" size="app" variant="secondary" onClick={() => setRemoving(null)} disabled={removeBusy}>
              {t.keepIt}
            </Button>
            <Button type="button" size="app" variant="destructive" loading={removeBusy} onClick={() => void confirmRemove()}>
              {removeBusy ? t.removing : t.remove}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

/** Add a place or change one: a name, what kind it is, and (if wanted) what you had when you started. */
function ChannelSheet({ target, editing, list, onClose, onRemove }: { target: string | null; editing: Account | null; list: Account[]; onClose: () => void; onRemove: (a: Account) => void }) {
  const t = useSettingsCopy();
  const { lang, copy } = useApp();
  const actions = useAccountActions();
  const open = target === "new" || !!editing;

  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("WALLET");
  const [opening, setOpening] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Start fresh each time it opens: empty for a new one, the saved values for an existing one.
  useEffect(() => {
    if (!target) return;
    setProblem(null);
    setName(editing?.name ?? "");
    setType(editing?.type ?? "WALLET");
    setOpening(editing?.openingBalanceKobo != null ? String(editing.openingBalanceKobo / 100) : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset on opening, not on every refresh of the list
  }, [target, editing?.id]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    const clean = name.trim();
    if (!clean) return setProblem(t.channelNameNeeded);
    if (nameTaken(list, clean, editing?.id)) return setProblem(t.channelNameTaken);
    let openingBalanceKobo: number | null = null;
    if (opening.trim()) {
      const parsed = parseNairaInput(opening);
      if (!parsed.ok) return setProblem({ empty: copy.noAmount, unreadable: copy.amountUnreadable, zero: copy.amountZero, "too-big": copy.amountTooBig }[parsed.reason]);
      openingBalanceKobo = parsed.kobo;
    }
    setProblem(null);
    setSaving(true);
    try {
      if (editing) await actions.update.mutateAsync({ id: editing.id, name: clean, type, openingBalanceKobo });
      else await actions.create.mutateAsync({ name: clean, type, openingBalanceKobo });
      toast(editing ? t.settingSaved : t.channelAdded(clean), { duration: 3000 });
      onClose();
    } catch (error) {
      // What was typed stays in the boxes.
      const message = friendlyError(error, lang);
      setProblem(`${message.title}. ${message.body}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ResponsiveSheet open={open} onClose={onClose} title={editing ? t.channelsEditTitle : t.channelsAddTitle}>
      {open && (
        <form onSubmit={save} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="channel-name" className="text-label-md">
              {t.channelNameLabel}
            </Label>
            <Input id="channel-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus={!editing} aria-invalid={!!problem} className="h-[52px] rounded-lg px-[14px] text-base" />
          </div>

          <div className="space-y-1.5">
            <p id="channel-kind" className="text-label-md">
              {t.channelKindLabel}
            </p>
            <div role="group" aria-labelledby="channel-kind" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {KINDS.map((k) => (
                <ChoiceTile key={k} selected={type === k} onClick={() => setType(k)}>
                  {t.channelKinds[k]}
                </ChoiceTile>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="channel-opening" className="text-label-md">
              {t.channelOpeningLabel}
            </Label>
            <Input id="channel-opening" inputMode="decimal" value={opening} onChange={(e) => setOpening(e.target.value)} className="pp-num h-[52px] rounded-lg px-[14px] text-base" />
            <p className="text-body-sm text-muted-foreground">{t.channelOpeningHint}</p>
          </div>

          {problem && (
            <p role="alert" className="rounded-lg bg-pp-warning-container p-3 text-body-sm text-pp-ink">
              {problem}
            </p>
          )}

          <div className="sticky bottom-0 -mx-1 grid gap-2 bg-background px-1 pb-1 pt-2">
            <Button size="app" type="submit" block loading={saving}>
              {saving ? copy.saving : copy.save}
            </Button>
            {editing && (
              <Button size="app" type="button" variant="ghost" block disabled={saving} onClick={() => onRemove(editing)}>
                {t.remove}
              </Button>
            )}
          </div>
        </form>
      )}
    </ResponsiveSheet>
  );
}
