import { MontageQuoteCard } from "@/components/montage-quote-card";
import { cn } from "@/lib/utils";

export function MontagePanel({
  idPrefix,
  heading,
  className,
}: {
  idPrefix: string;
  heading: string;
  className?: string;
}) {
  return (
    <div id="offerte" className={cn("scroll-mt-[calc(var(--kg-chrome)+16px)]", className)}>
      <MontageQuoteCard idPrefix={idPrefix} heading={heading} />
    </div>
  );
}
