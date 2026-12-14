import { VatLengthCaption, VatPrice } from "@/components/brand/vat-price";
import { centsToEuros, pdpAmounts } from "@/lib/format";

/** Stored variant amount, labelled per sold length, in the active btw mode. */
export function LengthPrice({ price, length }: { price: number; length: string }) {
  if (!(price > 0)) return <span className="font-mono text-[14px]">Prijs op aanvraag</span>;
  const unit = pdpAmounts(price);
  return (
    <span className="font-mono text-[14px]">
      <VatPrice incl={centsToEuros(unit.inclCents)} excl={centsToEuros(unit.exclCents)} />{" "}
      <VatLengthCaption length={length} className="text-kg-text-2" />
    </span>
  );
}
