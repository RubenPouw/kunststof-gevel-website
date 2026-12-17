import { lengthCaption } from "@/lib/catalog/brand-profiles";
import { exclVat, formatPrice, shippingBesidePriceCopy } from "@/lib/format";
import { cn } from "@/lib/utils";

export { shippingEstimateBothCopy, shippingEstimateInclCopy } from "@/lib/format";

/**
 * Both amounts stay in the HTML. The head script sets data-btw before paint
 * and CSS shows one, so the switch does not shift the layout.
 */
export function VatPrice({
  incl,
  excl,
  suffix = "",
  labeled = true,
  stacked = false,
  className,
}: {
  incl: number;
  excl?: number;
  suffix?: string;
  labeled?: boolean;
  /** Label under the amount, for a narrow column. */
  stacked?: boolean;
  className?: string;
}) {
  const net = excl ?? exclVat(incl);
  const side = (amount: number, text: string) => (
    <>
      <span className="whitespace-nowrap">
        {formatPrice(amount)}
        {suffix}
        {labeled && !stacked ? ` ${text}` : null}
      </span>
      {labeled && stacked ? <span className="mt-0.5 block text-[15px] font-normal leading-none">{text}</span> : null}
    </>
  );
  return (
    <span className={cn("kg-vat", className)}>
      <span className="kg-vat-incl">{side(incl, "incl. btw")}</span>
      <span className="kg-vat-excl">{side(net, "excl. btw")}</span>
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

/** Length caption for both modes. One line is visible, so the two amounts cannot glue. */
export function VatLengthCaption({
  length,
  className,
  withVat = true,
}: {
  length: string | undefined;
  className?: string;
  withVat?: boolean;
}) {
  const incl = lengthCaption(length, "incl", withVat);
  const excl = lengthCaption(length, "excl", withVat);
  if (!withVat && !/\d/.test(incl)) return null;
  return (
    <span className={cn("kg-vat", className)}>
      <span className="kg-vat-incl">{incl}</span>
      <span className="kg-vat-excl">{excl}</span>
    </span>
  );
}
