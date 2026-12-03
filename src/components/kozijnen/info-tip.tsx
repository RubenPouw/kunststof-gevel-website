"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { KOZIJN_TOOLTIPS, placeTooltip, type TooltipId } from "@/lib/kozijnen/tooltips";
import { cn } from "@/lib/utils";

const listeners = new Set<(id: string) => void>();

function claim(id: string) {
  for (const listener of listeners) listener(id);
}

function hoverCapable() {
  return window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? false;
}

export function InfoTip({ tip, className }: { tip: TooltipId; className?: string }) {
  const copy = KOZIJN_TOOLTIPS[tip];
  const reactId = useId();
  const tipId = `uitleg-${reactId.replace(/:/g, "")}`;
  const rootRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const bubbleRef = useRef<HTMLSpanElement>(null);
  const pinnedRef = useRef(false);
  const closeTimer = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);

  function clearClose() {
    if (closeTimer.current == null) return;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }

  function place() {
    const anchor = buttonRef.current?.getBoundingClientRect();
    const bubble = bubbleRef.current?.getBoundingClientRect();
    if (!anchor) return;
    const next = placeTooltip(
      { top: anchor.top, left: anchor.left, width: anchor.width, height: anchor.height },
      { width: bubble?.width || 280, height: bubble?.height || 96 },
      { width: window.innerWidth, height: window.innerHeight },
    );
    setPos({ top: next.top, left: next.left, width: next.width });
  }

  function show() {
    claim(reactId);
    setOpen(true);
  }

  function hide() {
    clearClose();
    pinnedRef.current = false;
    setOpen(false);
    setPos(null);
  }

  function scheduleHide() {
    if (pinnedRef.current) return;
    clearClose();
    closeTimer.current = window.setTimeout(() => {
      if (!pinnedRef.current) hide();
    }, 120);
  }

  useEffect(() => {
    function onClaim(id: string) {
      if (id === reactId) return;
      pinnedRef.current = false;
      setOpen(false);
      setPos(null);
    }
    listeners.add(onClaim);
    return () => {
      listeners.delete(onClaim);
      if (closeTimer.current != null) window.clearTimeout(closeTimer.current);
    };
  }, [reactId]);

  useLayoutEffect(() => {
    if (!open) return;
    place();
  }, [open, copy.text]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (rootRef.current?.contains(target) || bubbleRef.current?.contains(target)) return;
      hide();
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") hide();
    }
    function onMove() {
      place();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [open]);

  return (
    <span ref={rootRef} className={cn("inline-flex", className)}>
      <button
        ref={buttonRef}
        type="button"
        data-tip={tip}
        className="inline-grid size-8 shrink-0 place-items-center text-kg-navy"
        aria-label={`Uitleg: ${copy.label}`}
        aria-expanded={open}
        aria-describedby={open ? tipId : undefined}
        onMouseEnter={() => {
          if (!hoverCapable()) return;
          clearClose();
          show();
        }}
        onMouseLeave={() => {
          if (hoverCapable()) scheduleHide();
        }}
        onFocus={() => show()}
        onBlur={(event) => {
          const next = event.relatedTarget;
          if (next instanceof Node && rootRef.current?.contains(next)) return;
          hide();
        }}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          if (pinnedRef.current) {
            hide();
            return;
          }
          pinnedRef.current = true;
          show();
        }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
          <circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M9 8.1V13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
          <path d="M9 5h0.01" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
        </svg>
      </button>
      {open
        ? createPortal(
            <span
              ref={bubbleRef}
              id={tipId}
              role="tooltip"
              data-tip-bubble={tip}
              onMouseEnter={() => {
                if (hoverCapable()) clearClose();
              }}
              onMouseLeave={() => {
                if (hoverCapable()) scheduleHide();
              }}
              className="fixed z-[70] bg-kg-navy px-3 py-2 text-left text-[14px] leading-snug font-medium text-white"
              style={{
                top: pos?.top ?? 0,
                left: pos?.left ?? 8,
                width: pos?.width ?? 280,
                visibility: pos ? "visible" : "hidden",
              }}
            >
              {copy.text}
            </span>,
            document.body,
          )
        : null}
    </span>
  );
}

export function TipHeading({ tip, children, className }: { tip: TooltipId; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <p className="text-[17px] font-bold text-kg-navy">{children}</p>
      <InfoTip tip={tip} />
    </div>
  );
}

export function TipLegend({ tip, children, className }: { tip: TooltipId; children: ReactNode; className?: string }) {
  return (
    <legend className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <span>{children}</span>
      <InfoTip tip={tip} />
    </legend>
  );
}
