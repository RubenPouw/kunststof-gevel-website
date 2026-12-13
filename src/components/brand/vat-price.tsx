"use client";

import { lengthCaption } from "@/lib/catalog/brand-profiles";
import { exclVat, formatPrice, shippingBesidePriceCopy } from "@/lib/format";
import { useVatMode } from "@/components/brand/vat-provider";
import { cn } from "@/lib/utils";

export { shippingEstimateBothCopy, shippingEstimateInclCopy } from "@/lib/format";

/** One amount for the active mode. Particulier is incl., zakelijk is excl. */
export function VatPrice({
  incl,
  excl,
  suffix = "",
  labeled = true,
  className,
}: {
  incl: number;
  excl?: number;
  suffix?: string;
  labeled?: boolean;
  className?: string;
}) {
  const mode = useVatMode();
  const net = excl ?? exclVat(incl);
  const amount = mode === "excl" ? net : incl;
  const label = labeled ? (mode === "excl" ? " excl. btw" : " incl. btw") : "";
  return (
    <span className={cn("kg-vat", className)}>
      {formatPrice(amount)}
      {suffix}
      {label}
    </span>
  );
}

/** Checkout keeps both amounts on screen, whatever the header choice is. */
export function VatBoth({
  incl,
  excl,
  className,
}: {
  incl: number;
  excl?: number;
  className?: string;
}) {
  const net = excl ?? exclVat(incl);
  return (
    <span className={cn("inline-flex flex-col items-end text-right font-mono", className)}>
      <span>{formatPrice(net)} excl. btw</span>
      <span>{formatPrice(incl)} incl. 21% btw</span>
    </span>
  );
}

/** Short shipping line, always next to the price, in both modes. */
export function ShippingEstimate({ className }: { className?: string }) {
  return <span className={className}>{shippingBesidePriceCopy()}</span>;
}

/** Length caption for the active mode. One line, so the two amounts cannot glue. */
export function VatLengthCaption({
  length,
  className,
}: {
  length: string | undefined;
  className?: string;
}) {
  const mode = useVatMode();
  return <span className={className}>{lengthCaption(length, mode === "excl" ? "excl" : "incl")}</span>;
}
