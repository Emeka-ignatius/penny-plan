"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

interface Props<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: readonly (readonly [T, string])[];
  label: string;
  className?: string;
}

const hideScrollbar = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

/** One pill that moves between choices (period, type). Always one chosen; scrolls sideways on a narrow screen. */
export function SegmentedControl<T extends string>({ value, onChange, options, label, className }: Props<T>) {
  return (
    <ToggleGroup type="single" value={value} onValueChange={(v) => v && onChange(v as T)} aria-label={label} className={cn("flex w-fit max-w-full justify-start gap-1 overflow-x-auto rounded-lg bg-muted p-1", hideScrollbar, className)}>
      {options.map(([optionValue, text]) => (
        <ToggleGroupItem key={optionValue} value={optionValue} className="h-9 shrink-0 rounded-md px-3 text-label-md font-semibold text-muted-foreground dark:border dark:border-transparent dark:data-[state=on]:border-pp-selected-border data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm">
          {text}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
