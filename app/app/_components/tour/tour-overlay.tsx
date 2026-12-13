"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import type { TourStep } from "@/lib/messages/tour-copy";
import { tourArea } from "@/lib/i18n/areas/tour";
import { useCopy } from "../../_lib/use-t";
import { padBox, placeCard, type Box, type TourId } from "@/lib/tour/tour-logic";

/** The element a stop points at. A page can hold two (phone and desktop versions): the one actually on screen wins. */
const findTarget = (name: string): HTMLElement | null =>
  [...document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)].find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }) ?? null;

const PAD = 8;
const CARD_WIDTH = 320;

/**
 * The tour itself: the page dims, one thing is lit up, and a small card explains it. Next, Skip, Esc: always a way out,
 * and nothing is saved or changed by tapping through. Made by hand (a few KB) rather than a library, to stay inside the
 * app's size budget, and loaded only when a tour is about to start.
 */
export function TourOverlay({ tourId, steps: all, onFinish, onGiveUp }: { tourId: TourId; steps: TourStep[]; onFinish: (id: TourId) => void; onGiveUp: () => void }) {
  const tourCopy = useCopy(tourArea);
  const [steps, setSteps] = useState<TourStep[] | null>(null);
  const [index, setIndex] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [cardHeight, setCardHeight] = useState(190);
  const cardRef = useRef<HTMLDivElement>(null);
  const step = steps?.[index];

  // Wait for the page to draw what the tour points at (data may still be loading), then keep the stops that exist here.
  useEffect(() => {
    let tries = 0;
    const timer = setInterval(() => {
      const found = all.filter((s) => findTarget(s.target));
      // Wait for the first stop: the navigation is drawn before the page's data, and starting early would skip what matters.
      if (found.length > 0 && (found[0] === all[0] || tries >= 16)) {
        clearInterval(timer);
        setSteps(found);
      } else if (++tries > 16) {
        clearInterval(timer); // about four seconds: the page has nothing to point at, so say nothing
        onGiveUp();
      }
    }, 250);
    return () => clearInterval(timer);
  }, [all, onGiveUp]);

  const measure = useCallback(() => {
    const el = step ? findTarget(step.target) : null;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setBox(padBox({ top: r.top, left: r.left, width: r.width, height: r.height }, PAD));
  }, [step]);

  // Bring the stop into view, then keep the light on it through resizing, rotating and scrolling.
  useEffect(() => {
    if (!step) return;
    const el = findTarget(step.target);
    if (!el) return;
    if (getComputedStyle(el).position !== "fixed") {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    }
    measure();
    let frame = 0;
    const again = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const settle = setTimeout(measure, 350); // after a smooth scroll has finished
    window.addEventListener("resize", again);
    window.addEventListener("scroll", again, true);
    const observer = new ResizeObserver(again);
    observer.observe(el);
    return () => {
      clearTimeout(settle);
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", again);
      window.removeEventListener("scroll", again, true);
      observer.disconnect();
    };
  }, [step, measure]);

  useLayoutEffect(() => {
    if (cardRef.current) setCardHeight(cardRef.current.offsetHeight);
  }, [index, steps, box]);

  // Focus the main button on each stop, so Enter moves on and a screen reader reads the card.
  useEffect(() => {
    cardRef.current?.querySelector<HTMLElement>("[data-primary]")?.focus({ preventScroll: true });
  }, [index, steps]);

  const finish = useCallback(() => onFinish(tourId), [onFinish, tourId]);
  const next = useCallback(() => (steps && index < steps.length - 1 ? setIndex(index + 1) : finish()), [steps, index, finish]);

  // Esc skips. Tab stays inside the card (it is the only thing on the dimmed page you can use).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return finish();
      if (e.key !== "Tab" || !cardRef.current) return;
      const focusable = [...cardRef.current.querySelectorAll<HTMLElement>("button:not([disabled])")];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish]);

  if (!steps || !step || !box) return null;

  const width = Math.min(CARD_WIDTH, window.innerWidth - 32);
  const { top, left } = placeCard(box, { width: window.innerWidth, height: window.innerHeight }, { width, height: cardHeight });
  const last = index === steps.length - 1;

  return createPortal(
    <>
      {/* Catches taps so the page behind is not used by accident while a tour is open. */}
      <div aria-hidden className="fixed inset-0 z-[70]" />
      <div
        aria-hidden
        className="pp-motion pointer-events-none fixed z-[70] rounded-pp-lg border-2 border-pp-brand-on-dark transition-[top,left,width,height] duration-200"
        style={{ top: box.top, left: box.left, width: box.width, height: box.height, boxShadow: "0 0 0 9999px color-mix(in srgb, var(--pp-stage) 78%, transparent)" }}
      />
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-label={tourCopy.dialogLabel}
        aria-describedby="tour-body"
        style={{ top, left, width }}
        className="pp-motion fixed z-[71] rounded-pp-xl bg-pp-surface p-4 text-pp-ink shadow-pp-3 duration-200 animate-in fade-in">
        <p className="text-overline uppercase text-pp-ink-subtle">{tourCopy.stepOf(index + 1, steps.length)}</p>
        <h2 className="mt-1 text-title-md">{step.title}</h2>
        <p id="tour-body" className="mt-1 text-body-md text-pp-ink-muted">
          {step.body}
        </p>
        <div className="mt-4 flex items-center justify-between gap-2">
          {last ? <span /> : (
            <Button type="button" size="app" variant="ghost" onClick={finish}>
              {tourCopy.skip}
            </Button>
          )}
          <Button type="button" size="app" data-primary onClick={next}>
            {last ? tourCopy.done : tourCopy.next}
          </Button>
        </div>
      </div>
    </>,
    document.body,
  );
}
