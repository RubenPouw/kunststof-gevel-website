"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { VatPrice } from "@/components/brand/vat-price";
import { buttonVariants } from "@/components/ui/button";
import { useCart, type CartLine } from "@/lib/cart";
import {
  findQuickVariant,
  parseSkuQtyList,
  searchQuickOrder,
  type QuickOrderItem,
  type QuickOrderVariant,
} from "@/lib/catalog/quick-order";
import { centsToEuros, formatLengthMm, lineFromUnitIncl } from "@/lib/format";
import { cn } from "@/lib/utils";

type Draft = {
  slug: string;
  name: string;
  brand: string;
  variant: QuickOrderVariant;
  qty: number;
};

const fieldClass =
  "mt-1 h-11 w-full border border-transparent bg-kg-kalk px-3 font-mono text-[15px] text-kg-navy outline-none focus:border-kg-navy";

function colorsOf(item: QuickOrderItem) {
  return [...new Set(item.variants.map((variant) => variant.colorName))];
}

function lengthsOf(item: QuickOrderItem, colorName: string) {
  return [...new Set(item.variants.filter((variant) => variant.colorName === colorName).map((variant) => variant.length))];
}

function variantOf(item: QuickOrderItem, colorName: string, length: string) {
  return (
    item.variants.find((variant) => variant.colorName === colorName && variant.length === length) ??
    item.variants.find((variant) => variant.colorName === colorName)
  );
}

function upsert(list: Draft[], next: Draft) {
  const index = list.findIndex((row) => row.variant.sku === next.variant.sku);
  if (index < 0) return [...list, next];
  return list.map((row, i) =>
    i === index ? { ...row, qty: Math.min(999, row.qty + next.qty) } : row,
  );
}

export function QuickOrderForm({ items }: { items: QuickOrderItem[] }) {
  const router = useRouter();
  const { addMany } = useCart();
  const [query, setQuery] = useState("");
  const [pickedSlug, setPickedSlug] = useState("");
  const [color, setColor] = useState("");
  const [length, setLength] = useState("");
  const [qty, setQty] = useState("1");
  const [paste, setPaste] = useState("");
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [notice, setNotice] = useState("");

  const matches = useMemo(() => searchQuickOrder(items, query), [items, query]);
  const picked = items.find((item) => item.slug === pickedSlug);

  function choose(item: QuickOrderItem) {
    const first = item.variants[0];
    setPickedSlug(item.slug);
    setColor(first?.colorName ?? "");
    setLength(first?.length ?? "");
    setQuery("");
    setNotice("");
  }

  function chooseColor(next: string) {
    if (!picked) return;
    const lengths = lengthsOf(picked, next);
    setColor(next);
    setLength(lengths.includes(length) ? length : (lengths[0] ?? ""));
  }

  function addPicked() {
    if (!picked) return;
    const variant = variantOf(picked, color, length);
    const count = Math.min(999, Math.max(1, Number(qty) || 1));
    if (!variant) return;
    setDrafts((list) => upsert(list, { slug: picked.slug, name: picked.name, brand: picked.brand, variant, qty: count }));
    setNotice("");
  }

  function addPaste() {
    const parsed = parseSkuQtyList(paste);
    const missing: string[] = [];
    let next = drafts;
    for (const row of parsed.ok) {
      const found = findQuickVariant(items, row.sku);
      if (!found) {
        missing.push(row.sku);
        continue;
      }
      next = upsert(next, {
        slug: found.item.slug,
        name: found.item.name,
        brand: found.item.brand,
        variant: found.variant,
        qty: row.qty,
      });
    }
    setDrafts(next);
    const parts = [
      parsed.bad.length ? `Geen SKU;aantal: ${parsed.bad.join(", ")}` : "",
      missing.length ? `Niet gevonden: ${missing.join(", ")}` : "",
    ].filter(Boolean);
    setNotice(parts.join(". "));
    if (!parts.length) setPaste("");
  }

  function toCart() {
    const lines: CartLine[] = drafts.map((row) => ({
      productSlug: row.slug,
      variantSku: row.variant.sku,
      qty: row.qty,
      name: `${row.name}, ${row.variant.colorName.toLowerCase()}`,
      brand: row.brand,
      colorName: row.variant.colorName,
      price: row.variant.priceIncl,
      shopifyVariantId: row.variant.shopifyVariantId,
      hex: row.variant.hex,
      image: row.variant.image,
      length: row.variant.length,
      skuLabel: `Art. ${row.variant.sku}`,
    }));
    addMany(lines);
    router.push("/winkelwagen");
  }

  const colors = picked ? colorsOf(picked) : [];
  const lengths = picked ? lengthsOf(picked, color) : [];
  const selected = picked ? variantOf(picked, color, length) : undefined;

  return (
    <div className="mt-8 grid gap-6">
      <label className="block text-[15px]">
        Artikel
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={fieldClass}
          autoComplete="off"
        />
      </label>
      {matches.length > 0 ? (
        <ul className="border border-kg-lijn bg-white">
          {matches.map((item) => (
            <li key={item.slug} className="border-b border-kg-lijn last:border-b-0">
              <button
                type="button"
                onClick={() => choose(item)}
                className={cn(
                  "flex min-h-11 w-full items-center px-3 text-left text-[15px] hover:bg-kg-kalk",
                  item.slug === pickedSlug && "bg-kg-kalk",
                )}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {picked && selected ? (
        <div className="grid gap-3 sm:grid-cols-4">
          <label className="block text-[15px]">
            Kleur
            <select value={color} onChange={(event) => chooseColor(event.target.value)} className={fieldClass}>
              {colors.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[15px]">
            Lengte
            <select value={length} onChange={(event) => setLength(event.target.value)} className={fieldClass}>
              {lengths.map((value) => (
                <option key={value} value={value}>
                  {formatLengthMm(value)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[15px]">
            Aantal
            <input
              value={qty}
              onChange={(event) => setQty(event.target.value)}
              inputMode="numeric"
              className={fieldClass}
            />
          </label>
          <div className="flex items-end">
            <button type="button" onClick={addPicked} className={cn(buttonVariants({ variant: "primary" }), "w-full")}>
              Toevoegen
            </button>
          </div>
        </div>
      ) : null}
      <label className="block text-[15px]">
        Plaklijst
        <textarea
          value={paste}
          onChange={(event) => setPaste(event.target.value)}
          rows={4}
          placeholder="SKU;aantal"
          className="mt-1 w-full border border-transparent bg-kg-kalk p-3 font-mono text-[15px] text-kg-navy outline-none focus:border-kg-navy"
        />
      </label>
      <div>
        <button type="button" onClick={addPaste} className={buttonVariants({ variant: "outline" })}>
          Regels toevoegen
        </button>
      </div>
      {notice ? (
        <p className="border border-kg-navy px-3 py-2 text-[15px] text-kg-navy" role="alert">
          {notice}
        </p>
      ) : null}
      {drafts.length > 0 ? (
        <ul className="border border-kg-lijn bg-white">
          {drafts.map((row) => {
            const money = lineFromUnitIncl(row.variant.priceIncl, row.qty);
            return (
              <li key={row.variant.sku} className="grid items-center gap-3 border-b border-kg-lijn p-3 last:border-b-0 sm:grid-cols-[1fr_5rem_auto_auto]">
                <div>
                  <p className="text-[15px] font-medium">{row.name}</p>
                  <p className="font-mono text-[15px]">
                    {row.variant.sku} · {row.variant.colorName} · {formatLengthMm(row.variant.length)}
                  </p>
                </div>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={row.qty}
                  onChange={(event) => {
                    const count = Math.min(999, Math.max(1, Number(event.target.value) || 1));
                    setDrafts((list) => list.map((item) => (item.variant.sku === row.variant.sku ? { ...item, qty: count } : item)));
                  }}
                  aria-label={`Aantal ${row.variant.sku}`}
                  className="h-11 bg-kg-kalk px-2 text-right font-mono text-[15px]"
                />
                <p className="font-mono text-[15px]">
                  <VatPrice incl={centsToEuros(money.inclCents)} excl={centsToEuros(money.exclCents)} />
                </p>
                <button
                  type="button"
                  onClick={() => setDrafts((list) => list.filter((item) => item.variant.sku !== row.variant.sku))}
                  className="text-[15px] underline"
                >
                  Weg
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
      <button type="button" onClick={toCart} disabled={drafts.length === 0} className={buttonVariants({ variant: "signal" })}>
        In winkelwagen
      </button>
    </div>
  );
}
