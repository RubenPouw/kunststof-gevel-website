"use client";

import { useVatChoose, useVatMode } from "@/components/brand/vat-provider";
import type { VatMode } from "@/lib/vat-mode";
import { cn } from "@/lib/utils";

export function VatSwitch({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  const mode = useVatMode();
  const choose = useVatChoose();

  function pick(next: VatMode) {
    choose(next);
  }

  return (
    <div className="flex items-center gap-3">
      <div
        role="group"
        aria-label="Particulier of zakelijk"
        className={cn("kg-btw-switch", tone === "light" && "kg-btw-switch-light", className)}
      >
        <button type="button" data-mode="incl" aria-pressed={mode === "incl"} onClick={() => pick("incl")}>
          Particulier
        </button>
        <button type="button" data-mode="excl" aria-pressed={mode === "excl"} onClick={() => pick("excl")}>
          Zakelijk
        </button>
      </div>
      {mode === "excl" ? <span className="font-mono text-[13px] text-kg-signal">Op rekening mogelijk</span> : null}
    </div>
  );
}
