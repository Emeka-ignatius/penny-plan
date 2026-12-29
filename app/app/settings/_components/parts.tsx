"use client";

import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { friendlyError } from "@/lib/messages/messages";
import { settingsArea } from "@/lib/i18n/areas/settings";
import { cn } from "@/lib/utils";
import { useApp } from "../../_components/app-provider";
import { useCopy } from "../../_lib/use-t";

/** The Settings wording in the person's language. */
export const useSettingsCopy = () => useCopy(settingsArea);

/** The top of every Settings page: a way back, the title, and one plain line about it. */
export function PageHeader({ title, intro }: { title: string; intro?: string }) {
  const t = useSettingsCopy();
  return (
    <header className="space-y-1">
      <Link href="/app/settings" className="-ml-2 inline-flex min-h-touch items-center gap-1 rounded-pp-md px-2 text-label-md text-pp-ink-muted hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
        <ChevronLeft aria-hidden size={20} strokeWidth={1.75} />
        {t.backToSettings}
      </Link>
      <h1 className="text-headline-lg">{title}</h1>
      {intro && <p className="text-body-md text-muted-foreground">{intro}</p>}
    </header>
  );
}

/** A titled group of rows in one card. */
export function Section({ title, children, id }: { title?: string; children: ReactNode; id?: string }) {
  return (
    <section aria-labelledby={title ? `${id ?? title}-h` : undefined} className="space-y-2">
      {title && (
        <h2 id={`${id ?? title}-h`} className="text-overline uppercase text-pp-ink-muted">
          {title}
        </h2>
      )}
      <Card className="divide-y divide-pp-outline overflow-hidden rounded-pp-lg p-0 shadow-none">{children}</Card>
    </section>
  );
}

/** A row that goes to another page: icon, title, a line of what it is now, and an arrow. At least 48px tall. */
export function LinkRow({ href, icon: Icon, title, hint }: { href: string; icon: LucideIcon; title: string; hint?: string }) {
  return (
    <Link href={href} className="flex min-h-[64px] items-center gap-3 px-4 py-3 hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pp-brand">
      <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-pp-md bg-pp-sunken text-pp-ink-muted">
        <Icon size={22} strokeWidth={1.75} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-body-md font-semibold">{title}</span>
        {hint && <span className="block truncate text-body-sm text-pp-ink-muted">{hint}</span>}
      </span>
      <ChevronRight aria-hidden size={20} strokeWidth={1.75} className="shrink-0 text-pp-ink-subtle" />
    </Link>
  );
}

/** A row that does something right here instead of opening another page: icon, title and a line of what it does. */
export function ActionRow({ icon: Icon, title, hint, onClick, busy }: { icon: LucideIcon; title: string; hint?: string; onClick: () => void; busy?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={busy} aria-busy={busy || undefined} className="flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pp-brand disabled:opacity-60">
      <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-pp-md bg-pp-sunken text-pp-ink-muted">
        <Icon size={22} strokeWidth={1.75} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-body-md font-semibold">{title}</span>
        {hint && <span className="block truncate text-body-sm text-pp-ink-muted">{hint}</span>}
      </span>
    </button>
  );
}

/** A row with an on/off switch. The whole row is the tap target, and a note can say why it cannot be changed. */
export function SwitchRow({ id, title, hint, checked, onChange, disabled, note }: { id: string; title: string; hint?: string; checked: boolean; onChange: (on: boolean) => void; disabled?: boolean; note?: string }) {
  return (
    <div className="px-4 py-3">
      <label htmlFor={id} className={cn("flex min-h-12 items-center gap-3", disabled ? "opacity-60" : "cursor-pointer")}>
        <span className="min-w-0 flex-1">
          <span className="block text-body-md font-semibold">{title}</span>
          {hint && <span className="block text-body-sm text-pp-ink-muted">{hint}</span>}
        </span>
        <Switch id={id} checked={checked} onCheckedChange={onChange} disabled={disabled} className="h-7 w-12 [&>span]:size-6 data-[state=checked]:[&>span]:translate-x-5" />
      </label>
      {note && <p className="mt-1 text-body-sm text-pp-ink-subtle">{note}</p>}
    </div>
  );
}

/** A page could not be read: say what happened, kindly, and offer one button. Offline is a calm state, not an alarm. */
export function ReadProblem({ error, onRetry, retrying }: { error: unknown; onRetry: () => void; retrying: boolean }) {
  const { copy, lang } = useApp();
  const message = friendlyError(error, lang);
  return (
    <div role="status" className="space-y-3 rounded-pp-lg border border-pp-outline bg-pp-surface p-5">
      <p className="text-title-md">{message.title}</p>
      <p className="text-body-md text-pp-ink-muted">{message.body}</p>
      <Button type="button" size="app" variant="secondary" loading={retrying} onClick={onRetry}>
        {copy.tryAgain}
      </Button>
    </div>
  );
}

/** A small tile button for a short choice (income pattern, language, kind). One is always chosen. */
export function ChoiceTile({ selected, onClick, children, disabled }: { selected: boolean; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button type="button" aria-pressed={selected} disabled={disabled} onClick={onClick} className={cn("pp-motion flex min-h-12 items-center justify-center rounded-pp-md border px-3 py-2 text-center text-label-md transition duration-150 active:scale-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand", selected ? "border-pp-brand bg-pp-brand-container text-pp-on-brand-container dark:border-pp-selected-border" : "border-pp-outline bg-pp-surface hover:bg-pp-sunken")}>
      {children}
    </button>
  );
}

/** Native select, styled like our inputs (a real select is the lightest and works best on low-end phones). */
export const selectClass = "h-[52px] w-full rounded-lg border border-pp-input-border bg-pp-surface px-[14px] text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand";
