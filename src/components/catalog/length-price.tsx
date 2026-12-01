import { perLengthLabel } from "@/lib/facade/price-label";
import { formatPrice } from "@/lib/format";

/** Stored variant amount, labelled per sold length incl. btw. */
export function LengthPrice({ price, length }: { price: number; length: string }) {
  if (!(price > 0)) return <span className="font-mono text-[14px]">Prijs op aanvraag</span>;
  return (
    <span className="font-mono text-[14px]">
      {formatPrice(price)} <span className="text-kg-text-2">{perLengthLabel(length, "incl")}</span>
    </span>
  );
}
