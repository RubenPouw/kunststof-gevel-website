"use client";

import { useVatChoose, useVatMode } from "@/components/brand/vat-provider";
import type { VatMode } from "@/lib/vat-mode";
import { cn } from "@/lib/utils";

export function VatSwitch({
  tone = "dark",
  compact = false,
  className,
}: {
  tone?: "dark" | "light";
  compact?: boolean;
  className?: string;
}) {
  const mode = useVatMode();
  const choose = useVatChoose();

  function pick(next: VatMode) {
    choose(next);
  }

  return (
    <div className={cn("flex items-center", compact ? "gap-0" : "gap-3")}>
      <div
        role="group"
        aria-label="Incl. of excl. btw"
        className={cn(
          "kg-btw-switch",
          compact && "kg-btw-switch-compact",
          tone === "light" && "kg-btw-switch-light",
          className,
        )}
      >
        <button type="button" data-mode="incl" aria-pressed={mode === "incl"} onClick={() => pick("incl")}>
          Incl.
        </button>
        <button type="button" data-mode="excl" aria-pressed={mode === "excl"} onClick={() => pick("excl")}>
          Excl.
        </button>
      </div>
      {compact ? null : (
        <span className="kg-vat-excl font-mono text-[13px] text-kg-signal">Op rekening voor zakelijke klanten</span>
      )}
    </div>
  );
}
