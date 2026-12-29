"use client";

import { CategoryTile } from "@/components/category-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useApp } from "@/app/app/_components/app-provider";
import { cn } from "@/lib/utils";

const input = "h-[52px] rounded-lg border-pp-input-border px-[14px] text-base aria-[invalid=true]:border-pp-error aria-[invalid=true]:bg-pp-error-container";

/** Spent / Received. Two big buttons, one always chosen. */
export function TypeToggle({ value, onChange }: { value: "EXPENSE" | "INCOME"; onChange: (t: "EXPENSE" | "INCOME") => void }) {
  const { copy } = useApp();
  return (
    <ToggleGroup type="single" value={value} onValueChange={(v) => v && onChange(v as "EXPENSE" | "INCOME")} aria-label="Type" className="grid grid-cols-2 gap-2">
      {(["EXPENSE", "INCOME"] as const).map((t) => (
        <ToggleGroupItem key={t} value={t} className="h-12 rounded-lg bg-muted text-base font-semibold dark:border dark:border-pp-outline dark:data-[state=on]:border-pp-selected-border data-[state=on]:bg-secondary data-[state=on]:text-secondary-foreground data-[state=on]:ring-2 data-[state=on]:ring-primary dark:data-[state=on]:ring-0">
          {t === "EXPENSE" ? copy.spent : copy.received}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/** The amount, in naira. People type "1500", "1.5k" or "N1500". */
export function AmountField({ value, onChange, problem, autoFocus, label, id = "amount" }: { value: string; onChange: (v: string) => void; problem: string | null; autoFocus?: boolean; label?: string; id?: string }) {
  const { copy } = useApp();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-label-md">
        {label ?? copy.amountLabel}
      </Label>
      <Input id={id} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className={cn(input, "pp-num text-headline-md")} aria-invalid={!!problem} aria-describedby={problem ? `${id}-problem` : undefined} autoFocus={autoFocus} />
      {problem && (
        <p id={`${id}-problem`} role="alert" className="text-body-sm text-pp-warning">
          {problem}
        </p>
      )}
    </div>
  );
}

/** The category chip: tile + name, tap to change. */
export function CategoryChip({ categoryId, name, type, onClick }: { categoryId: string | null; name: string | null; type: "EXPENSE" | "INCOME"; onClick: () => void }) {
  const { copy } = useApp();
  return (
    <Button type="button" variant="outline" onClick={onClick} className="h-auto min-h-touch w-full justify-start gap-3 px-3 py-2 text-left">
      <CategoryTile categoryId={categoryId} type={type} />
      <span className="min-w-0 flex-1">
        <span className="block text-label-sm font-normal text-muted-foreground">{copy.categoryLabel}</span>
        <span className="block truncate text-body-md font-semibold">{name ?? copy.noCategory}</span>
      </span>
      <span className="text-label-md text-primary">{copy.changeCategory}</span>
    </Button>
  );
}

export function NoteField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { copy } = useApp();
  return (
    <div className="space-y-1.5">
      <Label htmlFor="note" className="text-label-md">
        {copy.noteLabel}
      </Label>
      <Input id="note" value={value} onChange={(e) => onChange(e.target.value)} maxLength={200} className={input} />
    </div>
  );
}
