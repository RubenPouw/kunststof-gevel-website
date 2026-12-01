import type { ListingLengthOption, ListingSwatch } from "@/lib/catalog/listing";
import { isRealListedLength } from "@/lib/catalog/measures";

/** Geen keuze bij 0 of 1 kleur. Vanaf 2 kleuren een select. */
export type RowColourMode = "none" | "text" | "select";

/** Eén lengte is tekst. Meerdere lengtes zijn een select zonder voorkeuze. */
export type RowLengthMode = "measure" | "text" | "select";

export type RowButtonLabel = "Bekijk" | "Kies lengte" | "In winkelwagen" | "Toegevoegd";

export function rowColourMode(colourCount: number): RowColourMode {
  if (colourCount <= 0) return "none";
  if (colourCount === 1) return "text";
  return "select";
}

export function realListingLengths(swatch: ListingSwatch | undefined): ListingLengthOption[] {
  return (swatch?.lengths ?? []).filter((item) => isRealListedLength(item.length));
}

export function rowLengthMode(lengthCount: number): RowLengthMode {
  if (lengthCount <= 0) return "measure";
  if (lengthCount === 1) return "text";
  return "select";
}

export function rowLengthChosen(mode: RowLengthMode, selected: string, choices: { length: string }[]) {
  if (mode !== "select") return true;
  return choices.some((item) => item.length === selected);
}

/** De variant die bij de gekozen lengte hoort. Bij meerdere lengtes is niets gekozen tot de klant kiest. */
export function rowVariant(
  swatch: ListingSwatch | undefined,
  choices: ListingLengthOption[],
  selected: string,
): ListingLengthOption | undefined {
  if (!swatch) return undefined;
  if (choices.length > 1) return choices.find((item) => item.length === selected);
  if (choices.length === 1) return choices[0];
  return swatch.lengths[0];
}

/** Laagste lengteprijs incl. btw. Nulprijzen tellen niet mee. */
export function lowestLengthPrice(choices: { price: number }[]) {
  const prices = choices.map((item) => item.price).filter((price) => price > 0);
  if (!prices.length) return undefined;
  return Math.min(...prices);
}

export function rowCanBuy(input: {
  hasPrice: boolean;
  lengthMode: RowLengthMode;
  lengthChosen: boolean;
  choices: { price: number }[];
  selectedPrice: number;
}) {
  if (!input.hasPrice) return false;
  if (input.lengthMode === "select" && !input.lengthChosen) {
    return input.choices.some((item) => item.price > 0);
  }
  return input.selectedPrice > 0;
}

export function rowCartButtonLabel(input: {
  canBuy: boolean;
  lengthMode: RowLengthMode;
  lengthChosen: boolean;
  added: boolean;
}): RowButtonLabel {
  if (!input.canBuy) return "Bekijk";
  if (input.lengthMode === "select" && !input.lengthChosen) return "Kies lengte";
  if (input.added) return "Toegevoegd";
  return "In winkelwagen";
}

/** Alleen een echte winkelwagenknop voegt een regel toe. "Kies lengte" focust de select. */
export function rowAddsToCart(label: RowButtonLabel) {
  return label === "In winkelwagen" || label === "Toegevoegd";
}
