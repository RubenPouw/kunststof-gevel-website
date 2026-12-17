"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { ProductPhoto } from "@/components/brand/product-photo";
import { PlaneSketch } from "@/components/facade/plane-sketch";
import { ColourName, colourOptionText } from "@/components/catalog/colour-name";
import { VatLengthCaption, VatPrice } from "@/components/brand/vat-price";
import { buttonVariants } from "@/components/ui/button";
import { parseMeters } from "@/lib/area";
import { useCart } from "@/lib/cart";
import { lengthOffer } from "@/lib/catalog/brand-profiles";
import { compareColourLabels } from "@/lib/catalog/colours";
import { parseLengthMeters } from "@/lib/catalog/text-rules";
import type { Product, ProductVariant } from "@/lib/catalog/types";
import { cartLineFromVariant } from "@/lib/facade/cart-line";
import {
  GEVEL_FACTS,
  GEVEL_FAQ,
  GEVEL_LEAD,
  GEVEL_PATH,
  GEVEL_STEPS,
  GEVEL_TIPS,
  GEVEL_TITLE,
} from "@/lib/facade/copy";
import { showsGevelCompleetLink } from "@/lib/facade/link";
import { coloursEqual, matchAccessories } from "@/lib/facade/match";
import { facadePhoto } from "@/lib/facade/photo-lookup";
import { orderPlane, planeShapeLabel, type PlaneShape } from "@/lib/facade/planes";
import { buildFacadeQuote, quoteMaterialMoney, type FacadeQuote, type FacadeQuoteLine } from "@/lib/facade/quote";
import { choiceFromCart, choiceFromQuery, variantForChoice, type FacadeChoice, type FacadeQuery } from "@/lib/facade/select";
import { hulpstukkenLineHref, ruleForProduct } from "@/lib/facade/rules";
import { centsToEuros, formatNlNumber, formatPrice, lineFromUnitIncl, pdpAmounts } from "@/lib/format";
import { deliveryIndication } from "@/lib/lead-time";
import { montagePartForLine, montageQuoteHref, saveMontageQuoteDraft } from "@/lib/montage-quote";
import { productAlt } from "@/lib/seo/alt";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const fieldClass =
  "mt-1 h-11 w-full border border-transparent bg-kg-kalk px-3 font-mono text-[14px] text-kg-navy outline-none focus:border-kg-navy";

type StepId = 1 | 2 | 3 | 4;

type PlaneDraft = {
  id: string;
  shape: PlaneShape;
  width: string;
  height: string;
  openings: string;
  outside: string;
  inside: string;
};

function blankPlane(id: string, shape: PlaneShape = "rechthoek"): PlaneDraft {
  return {
    id,
    shape,
    width: shape === "puntgevel" ? "6" : "8",
    height: shape === "puntgevel" ? "1.8" : "2.6",
    openings: "",
    outside: shape === "puntgevel" ? "0" : "2",
    inside: "0",
  };
}

function formatMeasure(value: number) {
  return value.toLocaleString("nl-NL", { maximumFractionDigits: 2 });
}

function staalHref(slug?: string) {
  const params = new URLSearchParams({ groep: "gevel" });
  if (slug) params.set("product", slug);
  return `/staalaanvraag?${params.toString()}`;
}

function brandRank(slug: string) {
  if (slug === "keralit") return 0;
  if (slug === "vinyplus") return 1;
  if (slug === "eurotexx") return 2;
  if (slug === "profex") return 3;
  return 10;
}

function colourChoices(product: Product) {
  const seen = new Map<string, { name: string; hex: string; popular: boolean }>();
  for (const variant of product.variants) {
    if ((variant.panelsPerM2 ?? product.panelsPerM2 ?? 0) <= 0) continue;
    if (!seen.has(variant.colorName)) {
      seen.set(variant.colorName, { name: variant.colorName, hex: variant.hex, popular: Boolean(variant.popular) });
    }
  }
  return [...seen.values()].sort((a, b) => {
    if (a.popular !== b.popular) return a.popular ? -1 : 1;
    return compareColourLabels(a.name, b.name);
  });
}

function lengthChoices(product: Product, colorName: string) {
  const map = new Map<string, ProductVariant>();
  for (const variant of product.variants) {
    if (!coloursEqual(variant.colorName, colorName)) continue;
    if ((variant.panelsPerM2 ?? product.panelsPerM2 ?? 0) <= 0) continue;
    const current = map.get(variant.length);
    if (!current || (variant.price > 0 && !(current.price > 0))) map.set(variant.length, variant);
  }
  return [...map.values()];
}

function choiceForProduct(product: Product): FacadeChoice | null {
  const variant =
    product.variants.find((item) => item.popular && (item.panelsPerM2 ?? 0) > 0 && item.price > 0) ??
    product.variants.find((item) => (item.panelsPerM2 ?? 0) > 0 && item.price > 0) ??
    product.variants.find((item) => (item.panelsPerM2 ?? 0) > 0);
  if (!variant) return null;
  return { slug: product.slug, colorName: variant.colorName, length: variant.length };
}

function LengthVat({ price, length }: { price: number; length: string }) {
  if (!(price > 0)) return <span className="font-mono text-[14px]">Prijs op aanvraag</span>;
  return (
    <span>
      <span className="font-mono text-[15px] font-bold">
        <VatPrice incl={centsToEuros(pdpAmounts(price).inclCents)} excl={centsToEuros(pdpAmounts(price).exclCents)} />
      </span>
      <VatLengthCaption length={length} className="mt-0.5 block font-mono text-[12px] text-kg-text-2" />
    </span>
  );
}

function CountStepper({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (next: number) => void;
  label: string;
}) {
  return (
    <div className="flex h-11 w-[132px] items-stretch border border-kg-lijn bg-white">
      <button
        type="button"
        className="grid w-11 place-items-center"
        onClick={() => onChange(Math.max(0, value - 1))}
        aria-label={`Minder ${label}`}
      >
        −
      </button>
      <input
        value={value}
        onChange={(event) => onChange(Math.max(0, Math.floor(Number(event.target.value) || 0)))}
        inputMode="numeric"
        className="min-w-0 flex-1 border-x border-kg-lijn bg-kg-kalk text-center font-mono text-[14px]"
        aria-label={`Aantal ${label}`}
      />
      <button type="button" className="grid w-11 place-items-center" onClick={() => onChange(value + 1)} aria-label={`Meer ${label}`}>
        +
      </button>
    </div>
  );
}

export function GevelCompleetFlow({
  products,
  photos,
  initial,
}: {
  products: Product[];
  photos: Record<string, string>;
  initial: FacadeQuery;
}) {
  const { add, lines, setQty: setCartQty } = useCart();
  const panels = useMemo(() => {
    return products.filter(showsGevelCompleetLink).sort((a, b) => {
      const rank = brandRank(a.brandSlug) - brandRank(b.brandSlug);
      if (rank) return rank;
      const brand = a.brand.localeCompare(b.brand, "nl");
      if (brand) return brand;
      return (a.workingWidthMm ?? 0) - (b.workingWidthMm ?? 0) || a.name.localeCompare(b.name, "nl");
    });
  }, [products]);
  const brands = useMemo(() => {
    const map = new Map<string, string>();
    for (const panel of panels) map.set(panel.brandSlug, panel.brand);
    return [...map.entries()].sort((a, b) => brandRank(a[0]) - brandRank(b[0]) || a[1].localeCompare(b[1], "nl"));
  }, [panels]);

  const urlChoice = useMemo(() => choiceFromQuery(products, initial), [initial, products]);
  const cartChoice = useMemo(
    () => (urlChoice ? null : choiceFromCart(products, lines)),
    [lines, products, urlChoice],
  );
  const [picked, setPicked] = useState<FacadeChoice | "cleared" | undefined>(undefined);
  const choice = picked === "cleared" ? null : (picked ?? urlChoice ?? cartChoice);
  const [brand, setBrand] = useState("");
  const [search, setSearch] = useState("");
  const [requested, setRequested] = useState<StepId>(1);
  const [planes, setPlanes] = useState<PlaneDraft[]>(() => [blankPlane("vlak-1")]);
  const nextPlane = useRef(2);
  const [edit, setEdit] = useState<{ signature: string; qty: Record<string, number> } | null>(null);
  const [addedFor, setAddedFor] = useState<string | null>(null);

  const panel = panels.find((item) => item.slug === choice?.slug);
  const variant = panel && choice ? variantForChoice(panel, choice) : undefined;
  const coverage = variant ? (variant.panelsPerM2 ?? panel?.panelsPerM2 ?? 0) : 0;
  const rule = panel ? ruleForProduct(panel) : null;

  const calculated = useMemo(() => {
    if (!panel || !variant || !rule || coverage <= 0) return [];
    return planes.map((draft, index) => ({
      draft,
      label: `Vlak ${index + 1}`,
      result: orderPlane({
        rule,
        shape: draft.shape,
        panelsPerM2: coverage,
        widthM: parseMeters(draft.width),
        heightM: parseMeters(draft.height),
        openingsM2: draft.openings.trim() === "" ? 0 : parseMeters(draft.openings),
        outsideCorners: parseMeters(draft.outside),
        insideCorners: parseMeters(draft.inside),
        panelLengthM: parseLengthMeters(variant.length),
        workingWidthMm: panel.workingWidthMm,
      }),
    }));
  }, [coverage, panel, planes, rule, variant]);

  const ready = calculated.length > 0 && calculated.every((item) => item.result.ok);
  const quote = useMemo(() => {
    if (!panel || !variant || !rule || !ready) return null;
    const good = calculated.flatMap((item) =>
      item.result.ok ? [{ id: item.draft.id, label: item.label, shape: item.draft.shape, order: item.result }] : [],
    );
    return buildFacadeQuote(panel, variant, good, matchAccessories(panel, products, variant.colorName), rule);
  }, [calculated, panel, products, ready, rule, variant]);

  const signature = quote?.lines.map((line) => `${line.key}:${line.qty}`).join("|") ?? "";
  const added = addedFor != null && addedFor === signature;
  const step: StepId = !variant && requested > 1 ? 1 : !quote && requested > 2 ? 2 : requested;

  function qtyOf(line: FacadeQuoteLine) {
    if (edit?.signature !== signature) return line.qty;
    return edit.qty[line.key] ?? line.qty;
  }

  function setLineQty(line: FacadeQuoteLine, next: number) {
    const base = edit?.signature === signature ? edit.qty : {};
    setEdit({ signature, qty: { ...base, [line.key]: next } });
    setAddedFor(null);
  }

  const materialMoney = quote ? quoteMaterialMoney(quote.lines, qtyOf) : null;
  const totalIncl = materialMoney ? centsToEuros(materialMoney.inclCents) : 0;
  const totalExcl = materialMoney ? centsToEuros(materialMoney.exclCents) : 0;
  const buyable = quote?.lines.filter((line) => qtyOf(line) > 0 && line.variant && line.variant.price > 0) ?? [];

  function go(next: StepId) {
    if (next > 1 && !variant) return;
    if (next > 2 && !quote) return;
    setRequested(next);
    document.getElementById("calculator")?.scrollIntoView({ block: "start" });
  }

  function addAll() {
    if (!quote) return;
    const known = new Set(lines.map((line) => line.variantSku));
    for (const line of quote.lines) {
      const qty = qtyOf(line);
      if (!line.product || !line.variant || !(line.variant.price > 0) || qty < 1) continue;
      if (known.has(line.variant.sku)) setCartQty(line.variant.sku, qty);
      else {
        add(cartLineFromVariant(line.product, line.variant, qty));
        known.add(line.variant.sku);
      }
    }
    setAddedFor(signature);
  }

  function openMontage() {
    if (!quote || !panel || !variant) return;
    const part = montagePartForLine({ name: panel.name, kind: "product" }) ?? "Gevel";
    const area = formatNlNumber(quote.netM2, 1);
    const picked = quote.lines.filter((line) => qtyOf(line) > 0);
    const draft = {
      areaM2: area,
      montageIncl: 0,
      materialIncl: totalIncl,
      parts: [part],
      message: [
        "Berekend via Is uw gevel compleet?",
        ...picked.map((line) => `${line.label}: ${line.detail}, ${qtyOf(line)}`),
        "",
        `Totaal: ${area} m²`,
        `Materiaal: ${formatPrice(totalIncl)} incl. btw`,
      ].join("\n"),
    };
    saveMontageQuoteDraft(draft);
    window.location.href = montageQuoteHref(draft);
  }

  const query = search.trim().toLocaleLowerCase("nl");
  const visible = panels.filter((item) => {
    if (brand && item.brandSlug !== brand) return false;
    if (!query) return true;
    return `${item.brand} ${item.name}`.toLocaleLowerCase("nl").includes(query);
  });

  const stickyLabel =
    step === 1 ? "Naar de vlakken" : step === 2 ? "Bereken de hulpstukken" : step === 3 ? "Naar het overzicht" : "Alles in winkelwagen";
  const stickyDisabled = step === 1 ? !variant || coverage <= 0 : step === 2 ? !quote : step === 4 ? buyable.length === 0 : false;

  return (
    <div className="pb-28">
      <header className="container-kg pt-8 pb-6 lg:pt-12">
        <p className="kicker">Complete gevel</p>
        <h1 className="mt-3 max-w-[12ch]">{GEVEL_TITLE}</h1>
        <p className="mt-4 max-w-2xl text-[17px] leading-normal text-kg-text-2">{GEVEL_LEAD}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a href="#calculator" className={cn(buttonVariants({ variant: "primary" }), "no-underline hover:no-underline")}>
            Kies een paneel
          </a>
          <Link href={staalHref(panel?.slug)} className={cn(buttonVariants({ variant: "outline" }), "no-underline hover:no-underline")}>
            Gratis kleurstalen
          </Link>
          <span className="font-mono text-[13px] text-kg-text-2">Je begint met het paneel en de kleur.</span>
        </div>
        <ul className="mt-8 grid gap-3 sm:grid-cols-3">
          {GEVEL_FACTS.map((fact) => (
            <li key={fact.title} className="border border-kg-lijn bg-kg-kalk p-4">
              <p className="font-medium">{fact.title}</p>
              <p className="mt-1 text-[14px] leading-normal text-kg-text-2">{fact.text}</p>
            </li>
          ))}
        </ul>
        <ol className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {GEVEL_STEPS.map((item) => (
            <li key={item.id} className="border border-kg-lijn bg-white p-4">
              <p className="font-mono text-[13px] text-kg-text-2">0{item.id}</p>
              <p className="mt-2 font-medium">{item.title}</p>
            </li>
          ))}
        </ol>
      </header>

      <div id="calculator" className="container-kg scroll-mt-28">
        <nav aria-label="Stappen" className="grid grid-cols-4 gap-2">
          {GEVEL_STEPS.map((item) => {
            const active = step === item.id;
            const allowed = item.id === 1 || (item.id === 2 && Boolean(variant)) || (item.id > 2 && Boolean(quote));
            return (
              <button
                key={item.id}
                type="button"
                disabled={!allowed && !active}
                aria-current={active ? "step" : undefined}
                onClick={() => go(item.id as StepId)}
                className={cn(
                  "min-h-11 border px-1 py-2 text-center",
                  active ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-white",
                  !allowed && !active && "opacity-45",
                )}
              >
                <span className="block font-mono text-[12px]">{item.id}</span>
                <span className="block text-[13px] font-medium sm:text-[14px]">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-6" data-gevel-step={step}>
          {step === 1 ? (
            <StepPanel
              panels={visible}
              brands={brands}
              brand={brand}
              onBrand={setBrand}
              search={search}
              onSearch={setSearch}
              panel={panel}
              variant={variant}
              photos={photos}
              onPick={(product) => {
                const next = choiceForProduct(product);
                if (next) setPicked(next);
              }}
              onColor={(name) => {
                if (!panel || !choice) return;
                const lengths = lengthChoices(panel, name);
                const keep = lengths.find((item) => item.length === choice.length) ?? lengths[0];
                if (!keep) return;
                setPicked({ slug: panel.slug, colorName: keep.colorName, length: keep.length });
              }}
              onLength={(length) => {
                if (!panel || !choice) return;
                setPicked({ ...choice, length });
              }}
              onClear={() => setPicked("cleared")}
              coverage={coverage}
            />
          ) : null}

          {step === 2 && panel && variant ? (
            <StepPlanes
              panel={panel}
              variant={variant}
              photos={photos}
              planes={calculated}
              wastePct={rule ? Math.round(rule.panelWaste * 100) : 10}
              quote={quote}
              onChange={(id, patch) => setPlanes((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)))}
              onShape={(id, shape) =>
                setPlanes((list) =>
                  list.map((item) =>
                    item.id === id ? { ...item, shape, outside: shape === "puntgevel" ? "0" : "2" } : item,
                  ),
                )
              }
              onRemove={(id) => setPlanes((list) => (list.length < 2 ? list : list.filter((item) => item.id !== id)))}
              onAdd={() => {
                if (planes.length >= 12) return;
                const id = `vlak-${nextPlane.current++}`;
                setPlanes((list) => [...list, blankPlane(id, list.some((item) => item.shape === "rechthoek") ? "puntgevel" : "rechthoek")]);
              }}
            />
          ) : null}

          {step === 3 && quote && panel && variant ? (
            <StepProfiles
              panel={panel}
              variant={variant}
              photos={photos}
              planes={calculated}
              quote={quote}
              wastePct={Math.round(quote.waste * 100)}
            />
          ) : null}

          {step === 4 && quote && panel && variant ? (
            <StepOverview
              panel={panel}
              photos={photos}
              quote={quote}
              qtyOf={qtyOf}
              onQty={setLineQty}
              totalIncl={totalIncl}
              totalExcl={totalExcl}
              added={added}
              onAdd={addAll}
              onMontage={openMontage}
            />
          ) : null}
        </div>

        <section className="mt-12 grid gap-3 lg:grid-cols-2">
          <div className="border border-kg-lijn bg-kg-kalk p-5">
            <h2 className="text-[22px] font-medium tracking-[-0.03em]">Eerst de kleur zien?</h2>
            <p className="mt-2 text-[15px] leading-normal text-kg-text-2">
              Gratis kleurstalen, in de brievenbus, tegen uw eigen gevel in daglicht.
            </p>
            <Link
              href={staalHref(panel?.slug)}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-4 no-underline hover:no-underline")}
            >
              Vraag gratis kleurstalen aan
            </Link>
            <p className="mt-2 text-[13px] text-kg-text-2">Je kiest het paneel en de kleur. Geen verplichtingen.</p>
          </div>
          <div className="border border-kg-navy bg-kg-navy p-5 text-kg-kalk">
            <h2 className="text-[22px] font-medium tracking-[-0.03em]">Ook laten monteren?</h2>
            <p className="mt-2 text-[15px] leading-normal text-kg-grind">
              De prijs op deze pagina is alleen het materiaal. In de winkelwagen kiest u zelf monteren of een offerte.
            </p>
            {quote ? (
              <button type="button" onClick={openMontage} className={cn(buttonVariants({ variant: "on-dark", size: "sm" }), "mt-4")}>
                Montage-offerte met deze maten
              </button>
            ) : (
              <Link
                href="/offerte-montage"
                className={cn(buttonVariants({ variant: "on-dark", size: "sm" }), "mt-4 no-underline hover:no-underline")}
              >
                Naar de montage-offerte
              </Link>
            )}
            <p className="mt-2 text-[13px] text-kg-grind">Je zit nergens aan vast.</p>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-[22px] font-medium tracking-[-0.03em]">Vragen over de berekening</h2>
          <div className="mt-4 border-t border-kg-lijn">
            {GEVEL_FAQ.map((item) => (
              <details key={item.q} className="border-b border-kg-lijn">
                <summary className="cursor-pointer py-4 text-[16px] font-medium">{item.q}</summary>
                <p className="pb-4 text-[15px] leading-normal text-kg-text-2">{item.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-[15px]">
            Twijfelt u over een lastige vorm, bel <a href={site.phoneHref}>{site.phone}</a>.
          </p>
        </section>
      </div>

      <div data-kg-dock="" className="fixed inset-x-0 bottom-0 z-40 border-t border-kg-navy bg-kg-navy text-kg-kalk">
        <div className="container-kg flex items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="font-mono text-[12px] text-kg-grind">Stap {step} van 4</p>
            <p className="truncate text-[14px]">
              {step === 4 && quote ? (
                <VatPrice incl={totalIncl} excl={totalExcl} />
              ) : panel && variant ? (
                <>
                  {panel.name}
                  {" · "}
                  <ColourName value={variant.colorName} />
                </>
              ) : (
                "Kies een paneel met foto"
              )}
            </p>
          </div>
          {step === 4 && added ? (
            <Link href="/winkelwagen" className={cn(buttonVariants({ variant: "signal", size: "sm" }), "no-underline hover:no-underline")}>
              Naar de winkelwagen
            </Link>
          ) : (
            <button
              type="button"
              disabled={stickyDisabled}
              onClick={() => (step === 4 ? addAll() : go((step + 1) as StepId))}
              className={buttonVariants({ variant: "signal", size: "sm" })}
            >
              {stickyLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function StepPanel({
  panels,
  brands,
  brand,
  onBrand,
  search,
  onSearch,
  panel,
  variant,
  photos,
  onPick,
  onColor,
  onLength,
  onClear,
  coverage,
}: {
  panels: Product[];
  brands: [string, string][];
  brand: string;
  onBrand: (slug: string) => void;
  search: string;
  onSearch: (value: string) => void;
  panel?: Product;
  variant?: ProductVariant;
  photos: Record<string, string>;
  onPick: (product: Product) => void;
  onColor: (name: string) => void;
  onLength: (length: string) => void;
  onClear: () => void;
  coverage: number;
}) {
  const colours = panel ? colourChoices(panel) : [];
  const lengths = panel && variant ? lengthChoices(panel, variant.colorName) : [];
  const stagePhoto = panel && variant ? facadePhoto(photos, panel, variant.colorName, variant) : undefined;

  useEffect(() => {
    if (!variant?.lengthAssumed) return;
    console.warn("[catalog] ontbrekend veld", { field: "Lengte" });
  }, [variant?.lengthAssumed]);

  return (
    <section aria-labelledby="gevel-stap-paneel">
      <h2 id="gevel-stap-paneel" className="text-[22px] font-medium tracking-[-0.03em]">
        Kies paneel en kleur
      </h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-normal text-kg-text-2">{GEVEL_TIPS.paneel}</p>
      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start">
        <div className={panel ? "order-2 lg:order-1" : "order-1"}>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={brand === ""}
              onClick={() => onBrand("")}
              className={cn("h-10 border px-3 text-[14px] font-medium", brand === "" ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-white")}
            >
              Alle
            </button>
            {brands.map(([slug, name]) => (
              <button
                key={slug}
                type="button"
                aria-pressed={brand === slug}
                onClick={() => onBrand(slug)}
                className={cn(
                  "h-10 border px-3 text-[14px] font-medium",
                  brand === slug ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-white",
                )}
              >
                {name}
              </button>
            ))}
          </div>
          <label className="mt-3 block font-mono text-[13px] text-kg-text-2">
            Zoek een paneel
            <input value={search} onChange={(event) => onSearch(event.target.value)} className={fieldClass} />
          </label>
          {panels.length === 0 ? (
            <p className="mt-3 border border-kg-navy px-3 py-2 text-[14px] text-kg-navy">Geen paneel met die naam.</p>
          ) : (
            <ul className="mt-3 max-h-[70vh] divide-y divide-kg-lijn overflow-auto border border-kg-lijn bg-white">
              {panels.map((item) => {
                const active = item.slug === panel?.slug;
                const offer = lengthOffer(item);
                const photo = facadePhoto(photos, item);
                return (
                  <li key={item.slug}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => onPick(item)}
                      className={cn("flex w-full items-center gap-3 p-3 text-left", active && "bg-kg-navy text-kg-kalk")}
                    >
                      <ProductPhoto
                        image={photo}
                        alt={productAlt(item)}
                        sizes="72px"
                        fallback={item.colors[0]?.hex || item.variants[0]?.hex}
                        bevel={16}
                        className="size-[72px] shrink-0 border border-kg-lijn"
                      />
                      <span className="min-w-0">
                        <span className={cn("block font-mono text-[12px]", active ? "text-kg-grind" : "text-kg-text-2")}>{item.brand}</span>
                        <span className="mt-0.5 block text-[15px] font-medium">{item.name}</span>
                        <span className={cn("mt-1 block font-mono text-[12px]", active ? "text-kg-grind" : "text-kg-text-2")}>
                          {item.workingWidthMm} mm werkend
                          {offer ? (
                            <>
                              {" · "}
                              <VatPrice
                                incl={centsToEuros(pdpAmounts(offer.incl).inclCents)}
                                excl={centsToEuros(pdpAmounts(offer.incl).exclCents)}
                              />
                            </>
                          ) : null}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className={panel ? "order-1 lg:order-2" : "order-2"}>
          {panel && variant ? (
            <div className="border border-kg-lijn bg-white p-4">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <ProductPhoto
                  image={stagePhoto}
                  alt={productAlt(panel, variant.colorName)}
                  sizes="(min-width: 1024px) 24vw, 100vw"
                  fallback={variant.hex}
                  bevel={24}
                  priority
                  className="aspect-[4/3] border border-kg-lijn"
                />
                <div>
                  <p className="font-mono text-[13px] text-kg-text-2">{panel.brand}</p>
                  <p className="mt-1 text-[20px] font-medium tracking-[-0.03em]">{panel.name}</p>
                  <p className="mt-2 text-[15px]">
                    <ColourName value={variant.colorName} />
                  </p>
                  <p className="mt-2 font-mono text-[13px] text-kg-text-2">{panel.workingWidthMm} mm werkend</p>
                  <div className="mt-3">
                    <LengthVat price={variant.price} length={variant.length} />
                  </div>
                  <p className="mt-2 font-mono text-[13px] text-kg-text-2">
                    {deliveryIndication({ category: panel.category, inStock: variant.inStock })}
                  </p>
                  <button type="button" onClick={onClear} className="mt-3 font-mono text-[12px] text-kg-text-2 underline">
                    Ander paneel
                  </button>
                </div>
              </div>
              <fieldset className="mt-5">
                <legend className="text-[17px] font-medium">Kies je kleur · {colourOptionText(variant.colorName)}</legend>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {colours.map((color) => {
                    const active = coloursEqual(color.name, variant.colorName);
                    const sample = panel.variants.find((item) => coloursEqual(item.colorName, color.name) && item.image?.url);
                    const photo = facadePhoto(photos, panel, color.name, sample);
                    return (
                      <button
                        key={color.name}
                        type="button"
                        aria-pressed={active}
                        aria-label={colourOptionText(color.name)}
                        onClick={() => onColor(color.name)}
                        className={cn(
                          "border border-kg-lijn bg-white p-1.5 text-left",
                          active && "outline outline-2 outline-offset-2 outline-kg-navy",
                        )}
                      >
                        <ProductPhoto
                          image={photo}
                          alt={productAlt(panel, color.name)}
                          sizes="120px"
                          fallback={color.hex}
                          bevel={16}
                          className="aspect-square"
                        />
                        <span className="mt-1 block text-[12px] leading-tight">
                          <ColourName value={color.name} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              {lengths.length > 1 ? (
                <fieldset className="mt-4">
                  <legend className="font-mono text-[13px] text-kg-text-2">Lengte</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {lengths.map((item) => (
                      <button
                        key={item.length}
                        type="button"
                        aria-pressed={item.length === variant.length}
                        onClick={() => onLength(item.length)}
                        className={cn(
                          "h-11 min-w-[110px] border px-3 font-mono text-[14px]",
                          item.length === variant.length ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-white",
                        )}
                      >
                        {item.length}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ) : null}
              {variant.lengthAssumed ? (
                <p className="mt-3 font-mono text-[13px] text-kg-text-2">
                  Berekend met paneellengte 6.000 mm.
                </p>
              ) : null}
              {coverage <= 0 ? (
                <p className="mt-3 border border-kg-navy px-3 py-2 text-[14px] text-kg-navy" role="alert">
                  Voor dit artikel is geen m²-dekking bekend.
                </p>
              ) : (
                <p className="mt-3 font-mono text-[13px] text-kg-text-2">
                  Eén lengte dekt {formatNlNumber(1 / coverage, 2)} m². Dat volgt uit {panel.workingWidthMm} mm werkend en de gekozen lengte.
                </p>
              )}
              <Link href={staalHref(panel.slug)} className="mt-3 inline-block text-[15px]">
                Vraag deze kleur als gratis staal aan
              </Link>
            </div>
          ) : (
            <div className="border border-kg-lijn bg-kg-kalk p-5">
              <p className="font-medium">Kies een paneel in de lijst.</p>
              <p className="mt-2 text-[15px] leading-normal text-kg-text-2">
                U ziet daarna de kleuren met foto, de lengte en de prijs per hele lengte incl. btw.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function StepPlanes({
  panel,
  variant,
  photos,
  planes,
  wastePct,
  quote,
  onChange,
  onShape,
  onRemove,
  onAdd,
}: {
  panel: Product;
  variant: ProductVariant;
  photos: Record<string, string>;
  planes: { draft: PlaneDraft; label: string; result: ReturnType<typeof orderPlane> }[];
  wastePct: number;
  quote: FacadeQuote | null;
  onChange: (id: string, patch: Partial<PlaneDraft>) => void;
  onShape: (id: string, shape: PlaneShape) => void;
  onRemove: (id: string) => void;
  onAdd: () => void;
}) {
  const photo = facadePhoto(photos, panel, variant.colorName, variant);
  return (
    <section aria-labelledby="gevel-stap-vlakken">
      <h2 id="gevel-stap-vlakken" className="text-[22px] font-medium tracking-[-0.03em]">
        Vul de vlakken in
      </h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-normal text-kg-text-2">{GEVEL_TIPS.vlakken}</p>
      <div className="mt-3 flex items-center gap-3 text-[15px]">
        <ProductPhoto
          image={photo}
          alt={productAlt(panel, variant.colorName)}
          sizes="48px"
          fallback={variant.hex}
          bevel={8}
          className="size-12 shrink-0 border border-kg-lijn"
        />
        <p>
          {panel.name}
          {" · "}
          <ColourName value={variant.colorName} />
          {" · "}
          <span className="font-mono text-[13px]">{variant.length}</span>
        </p>
      </div>
      <p className="mt-4 text-[14px] text-kg-text-2">
        De maten hieronder zijn een voorbeeld. Zet er uw eigen breedte en hoogte voor in de plaats. Snijverlies van deze lijn: {wastePct}%.
      </p>
      <div className="mt-5 space-y-5">
        {planes.map((item) => {
          const width = item.result.ok ? formatMeasure(item.result.widthM) : "";
          const height = item.result.ok ? formatMeasure(item.result.heightM) : "";
          return (
            <article key={item.draft.id} data-gevel-plane={item.label} className="border border-kg-lijn bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="text-[17px] font-medium">
                  {item.label}
                  <span className="ml-2 font-mono text-[13px] font-normal text-kg-text-2">{planeShapeLabel(item.draft.shape)}</span>
                </h3>
                {planes.length > 1 ? (
                  <button type="button" onClick={() => onRemove(item.draft.id)} className="font-mono text-[12px] text-kg-text-2 underline">
                    Verwijder dit vlak
                  </button>
                ) : null}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(["rechthoek", "puntgevel"] as const).map((shape) => (
                  <button
                    key={shape}
                    type="button"
                    aria-pressed={item.draft.shape === shape}
                    onClick={() => onShape(item.draft.id, shape)}
                    className={cn(
                      "h-11 border px-3 text-[14px] font-medium",
                      item.draft.shape === shape ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-white",
                    )}
                  >
                    {planeShapeLabel(shape)}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[14px] text-kg-text-2">
                {item.draft.shape === "puntgevel"
                  ? "Breedte maal hoogte tot de nok, gedeeld door twee."
                  : "Breedte maal hoogte."}
              </p>
              <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-start">
                <div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Measure id={`${item.draft.id}-breedte`} label="Breedte (m)" value={item.draft.width} onChange={(value) => onChange(item.draft.id, { width: value })} />
                    <Measure id={`${item.draft.id}-hoogte`} label="Hoogte (m)" value={item.draft.height} onChange={(value) => onChange(item.draft.id, { height: value })} />
                    <Measure
                      id={`${item.draft.id}-openingen`}
                      label="Ramen en deuren (m²)"
                      value={item.draft.openings}
                      onChange={(value) => onChange(item.draft.id, { openings: value })}
                    />
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Measure
                      id={`${item.draft.id}-buiten`}
                      label="Uitwendige hoeken"
                      value={item.draft.outside}
                      onChange={(value) => onChange(item.draft.id, { outside: value })}
                    />
                    <Measure
                      id={`${item.draft.id}-binnen`}
                      label="Inwendige hoeken"
                      value={item.draft.inside}
                      onChange={(value) => onChange(item.draft.id, { inside: value })}
                    />
                  </div>
                  {item.result.ok ? (
                    <p className="mt-3 font-mono text-[14px]">
                      {item.draft.shape === "puntgevel"
                        ? `${formatMeasure(item.result.widthM)} × ${formatMeasure(item.result.heightM)} m ÷ 2`
                        : `${formatMeasure(item.result.widthM)} × ${formatMeasure(item.result.heightM)} m`}{" "}
                      = {formatNlNumber(item.result.grossM2, 1)} m²
                      {item.result.openingsM2 > 0 ? ` minus ${formatNlNumber(item.result.openingsM2, 1)} m² openingen` : ""} ={" "}
                      {formatNlNumber(item.result.netM2, 1)} m². Met {wastePct}% snijverlies: {item.result.panels} panelen.
                    </p>
                  ) : (
                    <p className="mt-3 border border-kg-navy px-3 py-2 text-[14px] text-kg-navy" role="alert">
                      {item.result.error}
                    </p>
                  )}
                </div>
                <PlaneSketch
                  shape={item.draft.shape}
                  widthLabel={width}
                  heightLabel={height}
                  openings={item.result.ok && item.result.openingsM2 > 0}
                  hex={variant.hex}
                  title={`${item.label}, ${planeShapeLabel(item.draft.shape)} ${width || "onbekend"} bij ${height || "onbekend"} meter`}
                />
              </div>
            </article>
          );
        })}
      </div>
      {planes.length < 12 ? (
        <button type="button" onClick={onAdd} className={cn(buttonVariants({ variant: "outline" }), "mt-4")}>
          + Nog een vlak toevoegen
        </button>
      ) : (
        <p className="mt-4 text-[14px] text-kg-text-2">Tot 12 vlakken per berekening. Daarboven telt u een tweede ronde.</p>
      )}
      {quote ? (
        <p className="mt-4 border border-kg-lijn bg-kg-kalk p-4 font-mono text-[15px]" data-gevel-total>
          Totaal {formatNlNumber(quote.netM2, 1)} m² netto, {formatNlNumber(quote.orderM2, 1)} m² met snijverlies, {quote.panels}{" "}
          panelen.
        </p>
      ) : null}
    </section>
  );
}

function Measure({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label htmlFor={id} className="font-mono text-[13px] text-kg-text-2">
      {label}
      <input id={id} value={value} onChange={(event) => onChange(event.target.value)} inputMode="decimal" className={fieldClass} />
    </label>
  );
}

function StepProfiles({
  panel,
  variant,
  photos,
  planes,
  quote,
  wastePct,
}: {
  panel: Product;
  variant: ProductVariant;
  photos: Record<string, string>;
  planes: { draft: PlaneDraft; label: string; result: ReturnType<typeof orderPlane> }[];
  quote: NonNullable<ReturnType<typeof buildFacadeQuote>>;
  wastePct: number;
}) {
  return (
    <section aria-labelledby="gevel-stap-profielen">
      <h2 id="gevel-stap-profielen" className="text-[22px] font-medium tracking-[-0.03em]">
        Hulpstukken per vlak
      </h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-normal text-kg-text-2">
        {GEVEL_TIPS.profielen} Rekenregel van {ruleForProduct(panel).label}. Snijverlies {wastePct}%.
      </p>
      <div className="mt-5 space-y-5">
        {planes.map((item) =>
          item.result.ok ? (
            <article key={item.draft.id} className="border border-kg-lijn bg-white p-4">
              <h3 className="text-[17px] font-medium">
                {item.label}
                <span className="ml-2 font-mono text-[13px] font-normal text-kg-text-2">{planeShapeLabel(item.draft.shape)}</span>
              </h3>
              <p className="mt-1 font-mono text-[14px]">
                {formatNlNumber(item.result.netM2, 1)} m² netto, {item.result.panels} panelen, {item.result.outsideCorners} uitwendige
                hoeken, {item.result.insideCorners} inwendige hoeken.
              </p>
              <ul className="mt-3 divide-y divide-kg-lijn border-y border-kg-lijn">
                {quote.lines.map((line) => {
                  const share = line.perPlane.find((part) => part.id === item.draft.id);
                  return (
                    <li key={line.key} className="py-2 text-[14px]">
                      <span className="font-medium">{line.label}</span>
                      <span className="mt-0.5 block text-kg-text-2">{share?.note}</span>
                      {share && share.qty > 0 ? <span className="mt-0.5 block font-mono">{share.qty}× op dit vlak</span> : null}
                    </li>
                  );
                })}
              </ul>
            </article>
          ) : null,
        )}
      </div>
      <div className="mt-5 border border-kg-lijn bg-kg-kalk p-4">
        <h3 className="text-[17px] font-medium">Totaal van alle vlakken</h3>
        <ul className="mt-3 space-y-4">
          {quote.lines.map((line) => {
            const photo = line.product && line.variant ? facadePhoto(photos, line.product, line.variant.colorName, line.variant) : undefined;
            return (
              <li key={line.key} className="grid grid-cols-[72px_minmax(0,1fr)] gap-3">
                <ProductPhoto
                  image={photo}
                  alt={line.product ? productAlt(line.product, line.variant?.colorName) : line.label}
                  sizes="72px"
                  fallback={line.variant?.hex || variant.hex}
                  bevel={16}
                  className="size-[72px] border border-kg-lijn bg-white"
                />
                <div>
                  <p className="font-medium">{line.label}</p>
                  <p className="text-[14px] text-kg-text-2">{line.detail}</p>
                  <p className="mt-1 text-[14px] leading-normal">{line.place}</p>
                  <p className="mt-1 font-mono text-[14px]">{line.qty > 0 ? `${line.qty}× in totaal` : "niet nodig"}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-[14px]">
          <Link href={hulpstukkenLineHref(panel)}>Alle hulpstukken van deze lijn</Link>
        </p>
      </div>
    </section>
  );
}

function StepOverview({
  panel,
  photos,
  quote,
  qtyOf,
  onQty,
  totalIncl,
  totalExcl,
  added,
  onAdd,
  onMontage,
}: {
  panel: Product;
  photos: Record<string, string>;
  quote: NonNullable<ReturnType<typeof buildFacadeQuote>>;
  qtyOf: (line: FacadeQuoteLine) => number;
  onQty: (line: FacadeQuoteLine, next: number) => void;
  totalIncl: number;
  totalExcl: number;
  added: boolean;
  onAdd: () => void;
  onMontage: () => void;
}) {
  return (
    <section aria-labelledby="gevel-stap-overzicht" data-gevel-result>
      <h2 id="gevel-stap-overzicht" className="text-[22px] font-medium tracking-[-0.03em]">
        Overzicht
      </h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-normal text-kg-text-2">
        {formatNlNumber(quote.netM2, 1)} m² netto, {formatNlNumber(quote.orderM2, 1)} m² met snijverlies.{" "}
        <span className="kg-vat">
          <span className="kg-vat-incl">De prijs is per hele lengte incl. btw.</span>
          <span className="kg-vat-excl">De prijs is per hele lengte excl. btw.</span>
        </span>
      </p>
      <ul className="mt-5 divide-y divide-kg-lijn border border-kg-lijn bg-white">
        {quote.lines.map((line) => {
          const qty = qtyOf(line);
          const photo = line.product && line.variant ? facadePhoto(photos, line.product, line.variant.colorName, line.variant) : undefined;
          const priced = Boolean(line.variant && line.variant.price > 0);
          const href = line.product
            ? `/producten/${line.product.slug}${line.variant ? `?kleur=${encodeURIComponent(line.variant.colorName)}` : ""}`
            : undefined;
          return (
            <li key={line.key} className="grid gap-3 p-4 sm:grid-cols-[88px_minmax(0,1fr)_auto] sm:items-center">
              <ProductPhoto
                image={photo}
                alt={line.product ? productAlt(line.product, line.variant?.colorName) : line.label}
                sizes="88px"
                fallback={line.variant?.hex || "#C9C4B8"}
                bevel={16}
                className="size-[88px] border border-kg-lijn"
              />
              <div>
                <p className="font-mono text-[12px] text-kg-text-2">{line.label}</p>
                <p className="mt-1 text-[16px] font-medium">
                  {href ? (
                    <Link href={href} className="text-inherit no-underline hover:underline">
                      {line.detail}
                    </Link>
                  ) : (
                    line.detail
                  )}
                </p>
                {line.variant ? (
                  <p className="mt-1 text-[14px]">
                    <ColourName value={line.variant.colorName} />
                  </p>
                ) : null}
                {line.variant ? (
                  <div className="mt-1">
                    <LengthVat price={line.variant.price} length={line.variant.length} />
                  </div>
                ) : null}
                {priced && qty > 0 ? (
                  <p className="mt-1 font-mono text-[14px]">
                    <VatPrice
                      incl={centsToEuros(lineFromUnitIncl(line.variant!.price, qty).inclCents)}
                      excl={centsToEuros(lineFromUnitIncl(line.variant!.price, qty).exclCents)}
                    />
                  </p>
                ) : null}
                <p className="mt-1 font-mono text-[12px] text-kg-text-2">Berekend: {line.qty}</p>
              </div>
              {line.product && line.variant ? (
                <CountStepper value={qty} onChange={(next) => onQty(line, next)} label={line.label} />
              ) : (
                <p className="font-mono text-[13px] text-kg-text-2">niet in deze kleur</p>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-5 bg-kg-navy p-5 text-kg-kalk">
        <p className="text-[15px] text-kg-grind">
          <span className="kg-vat">
            <span className="kg-vat-incl">Totaal materiaal incl. btw</span>
            <span className="kg-vat-excl">Totaal materiaal excl. btw</span>
          </span>
        </p>
        <p className="mt-1 font-mono text-[32px] leading-none font-bold">
          <VatPrice incl={totalIncl} excl={totalExcl} />
        </p>
        <button type="button" onClick={onAdd} disabled={totalIncl <= 0} className={cn(buttonVariants({ variant: "signal" }), "mt-4")}>
          Alles in winkelwagen
        </button>
        <p className="mt-2 text-[13px] text-kg-grind">{GEVEL_TIPS.overzicht}</p>
        {added ? (
          <p className="mt-3 text-[15px]">
            Staat in de winkelwagen.{" "}
            <Link href="/winkelwagen" className="text-kg-signal underline">
              Naar de winkelwagen
            </Link>
          </p>
        ) : null}
        <button type="button" onClick={onMontage} className={cn(buttonVariants({ variant: "on-dark", size: "sm" }), "mt-4")}>
          Montage-offerte met deze maten
        </button>
      </div>
      <p className="mt-3 text-[14px] text-kg-text-2">
        Paneel: {panel.name}. Ontbreekt er een profiel in deze kleur, dan bestelt u alleen de artikelen die er zijn.{" "}
        <Link href={hulpstukkenLineHref(panel)}>Alle hulpstukken van deze lijn</Link>
      </p>
      <p className="mt-2 text-[13px] text-kg-text-2">
        <Link href={GEVEL_PATH}>Opnieuw beginnen zonder een paneel uit de winkelwagen</Link>
      </p>
    </section>
  );
}
