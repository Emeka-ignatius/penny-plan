"use client";

import { ArrowUp, Sparkle } from "lucide-react";
import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBudgetsSafe } from "./use-ask-context";
import { useCategories } from "@/lib/queries/categories";
import { recentEntries } from "@/lib/offline-sync/outbox";
import { listDebts } from "@/lib/offline-sync/debts";
import { debtsArea } from "@/lib/i18n/areas/debts";
import { useCopy } from "../../_lib/use-t";
import { friendlyError } from "@/lib/messages/messages";
import { askAssistant } from "@/lib/queries/assistant";
import { useAiConsent } from "../../_components/ai-consent";
import { useApp } from "../../_components/app-provider";
import { ensureCovered } from "../../_lib/ensure-covered";
import { answer, boundsOf, understand, type Answer } from "../_lib/ask";

interface Turn {
  id: number;
  question: string;
  answer: Answer;
  /** written by the AI helper (from the person's own numbers, through query tools) rather than by our rules */
  ai?: boolean;
}

const MAX_TURNS = 4;

function hrefFor(link: NonNullable<Answer["link"]>): string {
  const params = new URLSearchParams();
  if (link.period) params.set("period", link.period);
  if (link.categoryId) params.set("category", link.categoryId);
  if (link.type) params.set("type", link.type);
  const query = params.toString();
  return query ? `/app/activity?${query}` : "/app/activity";
}

/**
 * The conversation behind Ask Penny: plain questions, answered from the person's own entries by rules (see _lib/ask.ts).
 * It says when it did not understand and offers questions it can answer. The Insights card and the button that floats
 * over every screen both use it; whoever holds it keeps the conversation.
 */
export function useAskPenny() {
  const { lang, copy, diary } = useApp();
  const { ensure: ensureConsent, dialog: consentDialog } = useAiConsent();
  const { list: categories } = useCategories();
  const context = useBudgetsSafe();
  const debtCopy = useCopy(debtsArea);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);

  async function ask(raw: string) {
    const question = raw.trim().slice(0, 200);
    if (!question || busy) return;
    setBusy(true);
    try {
      const intent = understand(question, categories);
      // The answer reads this phone's entries, so first make sure the phone holds that whole period.
      if ("period" in intent && diary.online) await ensureCovered(diary.db, boundsOf(intent.period).start).catch(() => undefined);
      const entries = await recentEntries(diary.db, 1000, "personal");
      // Only a debt question reads the debts on this phone.
      const debts = intent.kind === "debts" ? await listDebts(diary.db) : null;
      const result = answer(intent, { entries, categories, copy, safeMessage: context.safeMessage, streakDays: context.streakDays, debts, debtCopy, question });
      const add = (turn: Omit<Turn, "id">) => setTurns((t) => [...t.slice(-(MAX_TURNS - 1)), { id: Date.now(), ...turn }]);

      // Our rules did not understand it. If we can reach the AI helper (and the person agrees), let it try; it reads
      // the person's numbers only through query tools, never the entries.
      if (intent.kind === "unknown" && diary.online && (await ensureConsent())) {
        try {
          const reply = await askAssistant(question);
          return add({ question, answer: { text: reply.answer }, ai: true });
        } catch (error) {
          return add({ question, answer: { text: friendlyError(error, lang).body } });
        }
      }
      add({ question, answer: result });
    } finally {
      setBusy(false);
    }
  }

  return { turns, busy, ask, consentDialog };
}

/** The conversation, the quick questions and the box to type in. `onNavigate` lets a sheet close when an answer's link is followed. */
export function AskPennyChat({ ask, onNavigate }: { ask: ReturnType<typeof useAskPenny>; onNavigate?: () => void }) {
  const { copy } = useApp();
  const debtCopy = useCopy(debtsArea);
  const inputId = useId();
  const [text, setText] = useState("");
  const { turns, busy } = ask;

  const send = (question: string) => {
    setText("");
    void ask.ask(question);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(text);
  };

  return (
    <>
      <div aria-live="polite" className="space-y-3">
        {turns.map((t) => (
          <div key={t.id} className="space-y-2">
            <p className="ml-auto w-fit max-w-[85%] rounded-pp-lg bg-secondary px-3 py-2 text-body-md text-secondary-foreground">{t.question}</p>
            <div className="max-w-[92%] rounded-pp-lg bg-muted px-3 py-2">
              <p className="pp-num text-body-md">{t.answer.text}</p>
              {t.ai && <p className="mt-1 text-label-sm text-muted-foreground">{copy.askAiFrom}</p>}
              {t.answer.page && (
                <Link href={t.answer.page} onClick={onNavigate} className="mt-1 inline-flex min-h-touch items-center text-label-md text-primary">
                  {debtCopy.askDebtLink}
                </Link>
              )}
              {t.answer.link && (
                <Link href={hrefFor(t.answer.link)} onClick={onNavigate} className="mt-1 inline-flex min-h-touch items-center text-label-md text-primary">
                  {copy.askFrom}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {busy && (
        <p role="status" className="mt-3 text-body-sm text-muted-foreground">
          {copy.askThinking}
        </p>
      )}

      <div role="group" aria-label={copy.askQuickLabel} className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-label-sm text-muted-foreground">{copy.askQuickLabel}</span>
        {copy.askQuick.map((q) => (
          <Button key={q} type="button" variant="ghost" disabled={busy} onClick={() => send(q)} className="h-auto min-h-9 rounded-full bg-muted px-3 py-1.5 text-left text-label-md font-semibold">
            {q}
          </Button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="mt-3 flex items-center gap-2">
        <Label htmlFor={inputId} className="sr-only">
          {copy.askTitle}
        </Label>
        <Input id={inputId} value={text} onChange={(e) => setText(e.target.value)} maxLength={200} placeholder={copy.askPlaceholder} autoComplete="off" enterKeyHint="send" className="h-12 flex-1 rounded-lg text-base" />
        <Button type="submit" size="icon" aria-label={copy.askButton} loading={busy} disabled={!text.trim()} className="size-12 shrink-0 rounded-lg">
          <ArrowUp aria-hidden strokeWidth={2} />
        </Button>
      </form>
      {ask.consentDialog}
    </>
  );
}

/** Ask Penny as a card on the Insights page. */
export function AskPenny() {
  const { copy } = useApp();
  const ask = useAskPenny();

  return (
    <Card className="rounded-pp-lg p-4 shadow-none">
      <div className="mb-4 flex items-center gap-3">
        <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-pp-md bg-pp-brand-container text-pp-on-brand-container">
          <Sparkle size={22} strokeWidth={1.75} fill="currentColor" fillOpacity={0.25} />
        </span>
        <div>
          <h2 className="text-title-md">{copy.askTitle}</h2>
          <p className="text-body-sm text-muted-foreground">{copy.askSubtitle}</p>
        </div>
      </div>
      <AskPennyChat ask={ask} />
    </Card>
  );
}
