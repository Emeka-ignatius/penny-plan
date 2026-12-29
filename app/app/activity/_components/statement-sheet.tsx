"use client";

import { FileDown, Mail } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { statementArea } from "@/lib/i18n/areas/statement";
import { friendlyError } from "@/lib/messages/messages";
import { downloadEntriesCsv } from "@/lib/queries/privacy";
import { requestStatement } from "@/lib/queries/statements";
import { cn } from "@/lib/utils";
import { useApp } from "../../_components/app-provider";
import { saveFile } from "../../_lib/save-file";
import { useCopy } from "../../_lib/use-t";
import { statementProblem, statementRequest, type StatementChoice } from "../_lib/statement";

/**
 * Ask for a spending statement: pick a period and it is emailed as a PDF, the way a bank sends one. The spreadsheet of
 * everything stays here too, for someone who wants to work with the numbers.
 */
export default function StatementSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { copy, lang, diary } = useApp();
  const s = useCopy(statementArea);
  const [period, setPeriod] = useState<StatementChoice>("LAST_WEEK");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [message, setMessage] = useState<{ text: string; good: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (open) setMessage(null);
  }, [open]);

  const choices: [StatementChoice, string][] = [
    ["THIS_WEEK", s.thisWeek],
    ["LAST_WEEK", s.lastWeek],
    ["THIS_MONTH", s.thisMonth],
    ["LAST_MONTH", s.lastMonth],
    ["CUSTOM", s.custom],
  ];

  async function send(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const request = statementRequest(period, from, to);
    if ("problem" in request) return setMessage({ text: s[request.problem], good: false });
    setBusy(true);
    setMessage(null);
    try {
      const result = await requestStatement(request.body);
      setMessage(result.sent && result.emailedTo ? { text: s.sent(result.emailedTo), good: true } : { text: s.empty, good: false });
    } catch (error) {
      const known = statementProblem(error);
      setMessage({ text: known ? String(s[known]) : friendlyError(error, lang).body, good: false });
    } finally {
      setBusy(false);
    }
  }

  async function exportCsv() {
    setExporting(true);
    try {
      const { blob, filename } = await downloadEntriesCsv();
      saveFile(blob, filename);
      toast(copy.exportReady);
    } catch (error) {
      const problem = friendlyError(error, lang);
      toast(problem.title, { description: problem.body });
    } finally {
      setExporting(false);
    }
  }

  return (
    <ResponsiveSheet open={open} onClose={onClose} title={s.title} description={s.intro}>
      <form onSubmit={(e) => void send(e)} className="space-y-4" noValidate>
        <div role="group" aria-label={s.periodLabel} className="grid grid-cols-2 gap-2">
          {choices.map(([value, label]) => (
            <Button
              key={value}
              type="button"
              variant="ghost"
              aria-pressed={period === value}
              onClick={() => {
                setPeriod(value);
                setMessage(null);
              }}
              className={cn(
                "h-12 rounded-lg bg-muted text-label-md dark:border dark:border-pp-outline",
                value === "CUSTOM" && "col-span-2",
                period === value && "bg-secondary text-secondary-foreground hover:bg-secondary dark:border-pp-selected-border",
              )}>
              {label}
            </Button>
          ))}
        </div>

        {period === "CUSTOM" && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="statement-from" className="text-label-md">
                {s.from}
              </Label>
              <Input id="statement-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="pp-num h-[52px] rounded-lg px-[14px] text-base" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="statement-to" className="text-label-md">
                {s.to}
              </Label>
              <Input id="statement-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="pp-num h-[52px] rounded-lg px-[14px] text-base" />
            </div>
          </div>
        )}

        {diary.counts.pending > 0 && <p className="text-body-sm text-pp-ink-muted">{s.waiting}</p>}
        {!diary.online && <p className="text-body-sm text-pp-ink-muted">{s.needsSignal}</p>}
        {message && (
          <p role={message.good ? "status" : "alert"} className={cn("text-body-md", message.good ? "text-pp-income" : "text-pp-warning")}>
            {message.text}
          </p>
        )}

        <Button type="submit" size="app" block loading={busy} disabled={!diary.online} className="gap-2">
          <Mail aria-hidden size={20} strokeWidth={1.75} />
          {busy ? s.sending : s.send}
        </Button>
        <p className="text-body-sm text-pp-ink-muted">{s.whatsapp}</p>

        <Button type="button" variant="ghost" size="app" block loading={exporting} disabled={!diary.online} onClick={() => void exportCsv()} className="gap-2 border-t">
          <FileDown aria-hidden size={20} strokeWidth={1.75} />
          {s.spreadsheet}
        </Button>
      </form>
    </ResponsiveSheet>
  );
}
