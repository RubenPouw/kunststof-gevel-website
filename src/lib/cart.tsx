"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { labelColour } from "@/lib/catalog/colours";
import { getVariant } from "@/lib/catalog/helpers";
import { getStaticProduct } from "@/lib/catalog/static";
import { isFacadePanel } from "@/lib/catalog/derive";
import {
  centsToEuros,
  exclVat,
  inclVat,
  lineFromUnitExcl,
  lineFromUnitIncl,
  quoteShipping,
  sumMoney,
  type LineMoney,
  type ShippingQuote,
} from "@/lib/format";
import { montagePostcodeResult, type MontagePostcodeResult } from "@/data/montage-postcodes";
import { parseMontageKeuze, type MontageKeuze } from "@/lib/montage-choice";
import { trackEcommerce } from "@/lib/tracking/ecommerce";

export { FREE_SHIPPING_FROM, SHIPPING_FLAT } from "@/lib/format";

const STORAGE_KEY = "kg-cart-v2";
/** Nieuwe sleutel. De oude `kg-cart-mount-v1` (0/1) wordt niet gelezen, zodat niets voorgeselecteerd is. */
const MONTAGE_KEY = "kg-cart-montage-v2";
const POSTCODE_KEY = "kg-montage-postcode-v1";
const EVENT_NAME = "kg-cart";

export type CartLine = {
  productSlug: string;
  variantSku: string;
  qty: number;
  name?: string;
  brand?: string;
  colorName?: string;
  price?: number;
  shopifyVariantId?: string;
  kind?: "product" | "kozijn";
  kozijnLayout?: string;
  kozijnQuery?: string;
  hex?: string;
  image?: string;
  length?: string;
  areaM2?: number;
  mount?: boolean;
  skuLabel?: string;
};

type ResolvedLine = {
  name: string;
  brand: string;
  colorName: string;
  /** Unit price of one whole length, including VAT. */
  unitIncl: number;
  /** Unit price excl. btw */
  unitExcl: number;
  /** incl: Shopify-stukprijs. excl: kozijn, bron is het excl.-bedrag. */
  basis: "incl" | "excl";
  hex: string;
  image?: string;
  length: string;
  areaM2: number;
  kind: "product" | "kozijn";
  skuLabel: string;
  inStock: boolean;
};

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  /** Som van de regels incl. btw, vóór korting en verzending. */
  materialIncl: number;
  remainingForFreeShipping: number;
  shippingQuote: ShippingQuote;
  montageKeuze: MontageKeuze | null;
  setMontageKeuze: (value: MontageKeuze) => void;
  montagePostcode: string;
  setMontagePostcode: (value: string) => void;
  montageArea: MontagePostcodeResult;
  add: (line: CartLine) => void;
  addMany: (lines: CartLine[]) => void;
  setQty: (variantSku: string, qty: number) => void;
  remove: (variantSku: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readRaw() {
  if (typeof window === "undefined") return "[]";
  return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
}

function readMontage() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(MONTAGE_KEY) ?? "";
}

function parseLines(raw: string): CartLine[] {
  try {
    const parsed = JSON.parse(raw) as CartLine[];
    return Array.isArray(parsed)
      ? parsed.filter((line) => line && typeof line.variantSku === "string" && typeof line.productSlug === "string")
      : [];
  } catch {
    return [];
  }
}

function persist(lines: CartLine[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event(EVENT_NAME));
}

function persistMontage(value: MontageKeuze) {
  window.localStorage.setItem(MONTAGE_KEY, value);
  window.dispatchEvent(new Event(EVENT_NAME));
}

function readPostcode() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(POSTCODE_KEY) ?? "";
}

function persistPostcode(value: string) {
  window.localStorage.setItem(POSTCODE_KEY, value);
  window.dispatchEvent(new Event(EVENT_NAME));
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener(EVENT_NAME, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(EVENT_NAME, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function resolveLine(line: CartLine): ResolvedLine | undefined {
  if (line.kind === "kozijn" && line.name && typeof line.price === "number") {
    return {
      name: line.name,
      brand: line.brand ?? "Kunststof kozijn",
      colorName: labelColour(line.colorName ?? ""),
      unitIncl: inclVat(line.price),
      unitExcl: line.price,
      basis: "excl",
      hex: line.hex ?? "#3b3f42",
      length: line.length ?? "",
      areaM2: 0,
      kind: "kozijn",
      skuLabel: line.skuLabel ?? "Kunststof kozijn",
      inStock: true,
    };
  }

  const product = getStaticProduct(line.productSlug);
  const variant = product ? getVariant(product, line.variantSku) : undefined;
  const name = line.name ?? product?.name;
  const priceIncl = typeof line.price === "number" ? line.price : variant?.price;
  if (!name || typeof priceIncl !== "number") return undefined;

  const coverage = variant?.panelsPerM2 ?? product?.panelsPerM2;
  const derivedArea =
    line.areaM2 ??
    (coverage && product && isFacadePanel(product) ? line.qty / coverage : 0);

  return {
    name,
    brand: line.brand ?? product?.brand ?? "",
    colorName: labelColour(line.colorName ?? variant?.colorName ?? ""),
    unitIncl: priceIncl,
    unitExcl: exclVat(priceIncl),
    basis: "incl",
    hex: line.hex ?? variant?.hex ?? "#c9c4b8",
    image: line.image ?? product?.images[0]?.url,
    length: line.length ?? variant?.length ?? "",
    areaM2: derivedArea,
    kind: "product",
    skuLabel: line.skuLabel ?? variant?.sku ?? line.variantSku,
    inStock: variant?.inStock ?? true,
  };
}

export function moneyForCartLine(line: CartLine): { resolved: ResolvedLine; money: LineMoney } | undefined {
  const resolved = resolveLine(line);
  if (!resolved) return undefined;
  const money =
    resolved.basis === "excl"
      ? lineFromUnitExcl(resolved.unitExcl, line.qty)
      : lineFromUnitIncl(resolved.unitIncl, line.qty);
  return { resolved, money };
}

export function resolveCartLine(line: CartLine) {
  return resolveLine(line);
}

function mergeLine(current: CartLine[], line: CartLine) {
  const existing = current.find((item) => item.variantSku === line.variantSku);
  return existing
    ? current.map((item) => (item.variantSku === line.variantSku ? { ...item, qty: item.qty + line.qty } : item))
    : [...current, line];
}

function trackAdd(line: CartLine) {
  const resolved = resolveLine(line);
  const unit = resolved?.unitIncl ?? (typeof line.price === "number" ? line.price : 0);
  if (unit <= 0) return;
  trackEcommerce("add_to_cart", {
    value: unit * line.qty,
    items: [
      {
        item_id: line.variantSku,
        item_name: resolved?.name ?? line.name ?? line.productSlug,
        item_brand: resolved?.brand || undefined,
        price: unit,
        quantity: line.qty,
      },
    ],
  });
}

export function CartProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "[]");
  const montageRaw = useSyncExternalStore(subscribe, readMontage, () => "");
  const postcodeRaw = useSyncExternalStore(subscribe, readPostcode, () => "");
  const lines = useMemo(() => parseLines(raw), [raw]);
  const montageKeuze = parseMontageKeuze(montageRaw);
  const montageArea = montagePostcodeResult(postcodeRaw);

  const add = useCallback((line: CartLine) => {
    persist(mergeLine(parseLines(readRaw()), line));
    trackAdd(line);
  }, []);

  const addMany = useCallback((incoming: CartLine[]) => {
    if (!incoming.length) return;
    let next = parseLines(readRaw());
    for (const line of incoming) next = mergeLine(next, line);
    persist(next);
    for (const line of incoming) trackAdd(line);
  }, []);

  const setQty = useCallback((variantSku: string, qty: number) => {
    const current = parseLines(readRaw());
    persist(
      qty < 1
        ? current.filter((item) => item.variantSku !== variantSku)
        : current.map((item) => (item.variantSku === variantSku ? { ...item, qty } : item)),
    );
  }, []);

  const remove = useCallback((variantSku: string) => {
    persist(parseLines(readRaw()).filter((item) => item.variantSku !== variantSku));
  }, []);

  const clear = useCallback(() => persist([]), []);

  const setMontageKeuze = useCallback((value: MontageKeuze) => persistMontage(value), []);
  const setMontagePostcode = useCallback((value: string) => persistPostcode(value), []);

  const value = useMemo(() => {
    const count = lines.reduce((sum, line) => sum + line.qty, 0);
    const material = sumMoney(lines.flatMap((line) => moneyForCartLine(line)?.money ?? []));
    const subtotal = centsToEuros(material.exclCents);
    const materialIncl = centsToEuros(material.inclCents);
    const shippingQuote = quoteShipping(subtotal, lines.length > 0, materialIncl);
    return {
      lines,
      count,
      subtotal,
      materialIncl,
      remainingForFreeShipping: shippingQuote.remainingExcl,
      shippingQuote,
      montageKeuze,
      setMontageKeuze,
      montagePostcode: postcodeRaw,
      setMontagePostcode,
      montageArea,
      add,
      addMany,
      setQty,
      remove,
      clear,
    };
  }, [add, addMany, clear, lines, montageArea, montageKeuze, postcodeRaw, remove, setMontageKeuze, setMontagePostcode, setQty]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart moet binnen CartProvider");
  return ctx;
}

