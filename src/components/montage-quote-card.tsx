import Link from "next/link";

import { QuoteForm } from "@/components/quote-form";
import { buttonVariants } from "@/components/ui/button";
import { MATERIAL_QUOTE_PATH, montageQuoteNote, type MontageQuoteDraft } from "@/lib/montage-quote";
import { montageIndicationCopy } from "@/lib/quote";
import { cn } from "@/lib/utils";

export function MontageQuoteCard({
  idPrefix,
  heading = "Ook laten monteren?",
  headingLevel = "h2",
  draft = null,
  ready = true,
}: {
  idPrefix: string;
  heading?: string;
  headingLevel?: "h1" | "h2";
  draft?: MontageQuoteDraft | null;
  ready?: boolean;
}) {
  const Heading = headingLevel;
  return (
    <section aria-labelledby={`${idPrefix}-titel`} className="kg-soft-card overflow-hidden">
      <div className="h-1 bg-kg-signal" aria-hidden />
      <div className="p-6 sm:p-8">
        <Heading
          id={`${idPrefix}-titel`}
          className="text-[22px] leading-snug font-medium tracking-[-0.03em] sm:text-[26px]"
        >
          {heading}
        </Heading>
        <p className="mt-3 max-w-xl text-[16px] leading-normal text-kg-text-2">
          Onze vakmensen monteren gevelbekleding en kozijnen. {montageIndicationCopy}
        </p>
        <p className="mt-4 text-[15px] font-semibold">Liever alleen materiaal?</p>
        <Link
          href={MATERIAL_QUOTE_PATH}
          className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "mt-3 inline-flex")}
        >
          Naar de materiaal-offerte
        </Link>
        <div className="mt-8">
          {ready ? (
            <QuoteForm
              idPrefix={idPrefix}
              plain
              montageExtras
              initialArea={draft?.areaM2 ?? ""}
              initialMessage={draft?.message ?? ""}
              initialParts={draft?.parts ?? []}
              indicativeNote={draft && draft.montageIncl > 0 ? montageQuoteNote(draft) : undefined}
            />
          ) : (
            <div aria-busy="true" className="grid gap-3">
              <p className="sr-only">Het formulier wordt geladen.</p>
              <div className="h-11 animate-pulse bg-kg-lijn" />
              <div className="h-11 animate-pulse bg-kg-lijn" />
              <div className="h-28 animate-pulse bg-kg-lijn" />
              <div className="h-11 w-40 animate-pulse bg-kg-lijn" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
