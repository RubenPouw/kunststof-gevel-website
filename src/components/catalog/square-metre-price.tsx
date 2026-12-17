import { VatPrice } from "@/components/brand/vat-price";

/** Approximate price per m². Renders nothing when the figure cannot be calculated. */
export function SquareMetrePrice({ incl }: { incl: number | undefined }) {
  if (!incl || incl <= 0) return null;
  return (
    <span className="mt-1 block font-mono text-[15px] text-kg-text-2">
      ± <VatPrice incl={incl} labeled={false} suffix=" /m²" />
    </span>
  );
}
