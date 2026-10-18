"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
}

/**
 * DESIGN.md sheets in shadcn parts: a bottom drawer you can swipe away on a phone, a right-hand panel on a wide
 * screen. Both close with Esc, the visible ✕ or a tap outside, and the caller keeps the sheet in the URL so the
 * phone's Back button closes it too.
 */
export function ResponsiveSheet({ open, onClose, title, description, children }: Props) {
  const wide = useMediaQuery("(min-width: 1024px)");
  const onOpenChange = (next: boolean) => {
    if (!next) onClose();
  };
  const hint = cn("text-sm text-muted-foreground", !description && "sr-only");

  if (wide) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-[440px] overflow-y-auto rounded-l-[28px] sm:max-w-[440px]">
          <SheetHeader className="text-left">
            <SheetTitle className="text-headline-md">{title}</SheetTitle>
            <SheetDescription className={hint}>{description ?? title}</SheetDescription>
          </SheetHeader>
          <div className="mt-4">{children}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} shouldScaleBackground={false}>
      <DrawerContent className="max-h-[92dvh] rounded-t-[28px]">
        <DrawerHeader className="flex flex-row items-start justify-between gap-3 pb-0 text-left">
          <div>
            <DrawerTitle className="text-headline-md">{title}</DrawerTitle>
            <DrawerDescription className={hint}>{description ?? title}</DrawerDescription>
          </div>
          <DrawerClose aria-label="Close" className="-mr-2 flex h-touch w-touch shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <X aria-hidden size={24} strokeWidth={1.75} />
          </DrawerClose>
        </DrawerHeader>
        <div className="overflow-y-auto px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">{children}</div>
      </DrawerContent>
    </Drawer>
  );
}
