import { lengthCaption } from "@/lib/catalog/brand-profiles";

/** Same caption as the price fix: the stored variant amount, per whole length. */
export function perLengthLabel(length: string, vat: "incl" | "excl" = "incl"): string {
  return lengthCaption(length, vat);
}
