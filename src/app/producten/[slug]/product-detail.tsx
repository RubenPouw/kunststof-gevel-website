"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { ShippingEstimate, VatLengthCaption, VatPrice } from "@/components/brand/vat-price";
import { VatSwitch } from "@/components/brand/vat-switch";
import { AdviceBlock } from "@/components/catalog/advice-block";
import { AreaCalculator } from "@/components/catalog/area-calculator";
import { CompleteFacade } from "@/components/catalog/complete-facade";
import { ForgetDrawer } from "@/components/catalog/forget-drawer";
import { MatchingAccessories } from "@/components/catalog/matching-accessories";
import { KozijnPassenBlock } from "@/components/kozijn-passen-block";
import { SheetCalculator } from "@/components/catalog/sheet-calculator";
import { ProductCard } from "@/components/brand/product-card";
import { ProductPhoto } from "@/components/brand/product-photo";
import { HeroAside } from "@/components/catalog/hero-aside";
import { ColourName } from "@/components/catalog/colour-name";
import { ColourTip } from "@/components/catalog/colour-tip";
import { SampleAddButton } from "@/components/samples/sample-add-button";
import { buttonVariants } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { cartLineFromVariant } from "@/lib/facade/cart-line";
import { showsGevelCompleetLink } from "@/lib/facade/link";
import { coloursEqual, isCladdingPanel } from "@/lib/facade/match";
import { findVariant, uniqueLengths } from "@/lib/catalog/derive";
import { productDescriptionView } from "@/lib/catalog/description-view";
import { describeMeasure, isRealListedLength } from "@/lib/catalog/measures";
import { priceUnitSuffix } from "@/lib/catalog/price-unit";
import { getDefaultVariant, productHasPrice, profileRole } from "@/lib/catalog/helpers";
import type { Product, ProductVariant } from "@/lib/catalog/types";
import { colourOptionText } from "@/lib/catalog/colours";
import type { HeroAsidePhoto } from "@/lib/catalog/hero-aside";
import { trackEcommerce } from "@/lib/tracking/ecommerce";
import { pricePerSquareMetre } from "@/lib/catalog/square-metre";
import { centsToEuros, exclVat, formatLengthMm, pdpAmounts } from "@/lib/format";
import { customerDeliveryLine } from "@/lib/lead-time";
import { productAlt } from "@/lib/seo/alt";
import { stockLabel } from "@/lib/week";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "omschrijving", label: "Omschrijving" },
  { id: "montage", label: "Montage" },
  { id: "garantie", label: "Garantie" },
  { id: "downloads", label: "Downloads" },
] as const;

function tabCopy(sheet: boolean, id: (typeof TABS)[number]["id"]) {
  if (id === "omschrijving") return "";
  if (sheet) {
    if (id === "montage") {
      return "Buiten komt de plaat op een geventileerde achterconstructie. Kit de spouw niet dicht. Bevestig volgens het voorschrift van de lijn. Wij leveren de plaat heel, 3050 × 1300 × 6 mm, en zagen niet op maat.";
    }
    if (id === "garantie") {
      return "Garantie volgt het voorschrift van de productlijn. Wij noemen geen termijn die niet op het artikel staat.";
    }
    return "Een montageblad sturen we op verzoek, als de lijn dat document heeft. Vraag het via de telefoon of de mail, dan kijken we welk blad bij deze plaat hoort.";
  }
  if (id === "montage") {
    return "Regels min. 21 × 32 mm, hart op hart 300 mm, ventilatiespouw min. 20 mm. Start met het aluminium startprofiel, plaats de panelen in het profiel en schroef met rvs 4,5 × 40. Boor 1 mm ruimer zodat het materiaal kan werken.";
  }
  if (id === "garantie") {
    return "10 jaar fabrieksgarantie op kleur- en vormvastheid bij montage volgens voorschrift. Wij regelen het contact met de fabrikant.";
  }
    return "";
}

export function ProductDetail({
  product,
  related,
  companions = [],
  categoryName,
  categoryHref,
  crumbs,
  heading,
  deliveryNote,
  initialColor,
  asidePhoto = null,
  brandLogo,
  reviews,
}: {
  product: Product;
  related: Product[];
  companions?: Product[];
  categoryName: string;
  categoryHref?: string;
  crumbs?: { name: string; path: string }[];
  heading?: string;
  deliveryNote?: string;
  initialColor?: string;
  /** Real panel photo used only when this article has no Shopify image. */
  asidePhoto?: HeroAsidePhoto | null;
  brandLogo?: string;
  reviews?: { google: string; googleHref: string; webwinkelkeur?: string; webwinkelkeurHref?: string };
}) {
  const router = useRouter();
  const viewed = useRef("");
  const fallback = getDefaultVariant(product);
  const lengths = uniqueLengths(product).filter((value) => isRealListedLength(value));
  const showLength = lengths.length > 1;
  const starting =
    (initialColor && product.variants.find((item) => coloursEqual(item.colorName, initialColor))?.colorName) ||
    fallback.colorName;
  const [colorName, setColorName] = useState(starting);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [length, setLength] = useState(fallback.length);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [forgetOpen, setForgetOpen] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("omschrijving");
  const { add, lines } = useCart();
  const cartLines = lines.length;

  const selected: ProductVariant = useMemo(
    () => findVariant(product, colorName, length) ?? fallback,
    [colorName, fallback, length, product],
  );

  const mainImage =
    product.images.find((image) => image.url === imageUrl) ?? selected.image ?? product.images[0];

  function chooseColor(name: string) {
    setColorName(name);
    setImageUrl(null);
  }

  const sheet = product.saleUnit === "sheet";
  const cladding = isCladdingPanel(product);
  const canBuy = productHasPrice(product) && selected.price > 0;
  const unit = pdpAmounts(selected.price);
  const unitExcl = centsToEuros(unit.exclCents);
  const priceM2Incl = canBuy
    ? pricePerSquareMetre({
        priceIncl: selected.price,
        workingWidthMm: sheet ? undefined : product.workingWidthMm,
        length: sheet ? undefined : selected.length,
        sheetM2: sheet ? product.sheetM2 : undefined,
      })
    : undefined;
  const priceM2Excl = priceM2Incl ? exclVat(priceM2Incl) : undefined;
  const status = stockLabel(selected.inStock, selected.stockText);
  const skuShort = selected.sku.replace(/-3M$/, "");
  const measure = describeMeasure(product.name, selected.length, product.workingWidthMm);
  const measureText =
    measure.text === "Stuk" ? "per stuk" : measure.label === "Lengte" ? measure.text : `${measure.label} ${measure.text}`;
  const sampleColor = {
    id: selected.sampleId,
    brandSlug: product.brandSlug,
    brandName: product.brand,
    colorName: selected.colorName,
    hex: selected.hex,
    ral: selected.ral,
  };

  useEffect(() => {
    if (!canBuy) return;
    const key = `${product.slug}:${selected.sku}`;
    if (viewed.current === key) return;
    viewed.current = key;
    trackEcommerce("view_item", {
      value: selected.price,
      items: [
        {
          item_id: selected.sku,
          item_name: product.name,
          item_brand: product.brand,
          price: selected.price,
          quantity: 1,
        },
      ],
    });
  }, [canBuy, product.brand, product.name, product.slug, selected.price, selected.sku]);

  function onAdd(amount = qty) {
    if (!canBuy) return;
    const line = cartLineFromVariant(product, selected, amount);
    add({ ...line, skuLabel: `Art. ${skuShort} · ${measureText}` });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
    if (cladding) setForgetOpen(true);
  }

  const specs = sheet
    ? [
        ["Afmeting", "3050 × 1300 mm"],
        ["Dikte", "6 mm"],
        ["Per plaat", "3,965 m²"],
        ["Zaagwerk", "Nee, hele plaat"],
        ["Lijn", product.brand],
        ["Kleur", selected.colorName],
        ["RAL", selected.ral ?? ""],
      ].filter((row): row is [string, string] => Boolean(row[1]))
    : [
        ["Werkende breedte", measure.label === "Werkende breedte" ? "" : product.workingWidthMm ? `${product.workingWidthMm} mm` : ""],
        ["Dikte", product.specs.find((spec) => /dikte/i.test(spec.label))?.value ?? ""],
        [measure.label, measure.text === "Stuk" ? "" : measure.text],
        ["Kleur", `${selected.colorName}${selected.ral ? ` ${selected.ral}` : ""}`],
        ["Brandklasse", product.specs.find((spec) => /brand/i.test(spec.label))?.value ?? ""],
      ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <div className="container-kg py-8 sm:py-10">
      <nav aria-label="Kruimelpad" className="font-mono text-[13px] text-kg-text-2">
        {crumbs ? (
          crumbs.map((crumb, index) => (
            <span key={crumb.path}>
              {index > 0 ? " / " : null}
              <Link href={crumb.path} className="no-underline hover:underline">
                {crumb.name}
              </Link>
            </span>
          ))
        ) : (
          <>
            <Link href="/" className="no-underline hover:underline">
              Home
            </Link>
            {" / "}
            <Link href={categoryHref ?? `/${product.category}`} className="no-underline hover:underline">
              {categoryName}
            </Link>
            {product.brand ? (
              <>
                {" / "}
                <Link href={`/merken/${product.brandSlug}`} className="no-underline hover:underline">
                  {product.brand}
                </Link>
              </>
            ) : null}
          </>
        )}
      </nav>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">
        <div>
          <div className="relative">
            {mainImage ? (
              <ProductPhoto
                image={mainImage}
                alt={productAlt(product, selected.colorName)}
                sizes="(min-width: 1024px) 600px, 100vw"
                fallback={selected.hex}
                bevel={24}
                priority
                className="aspect-square border border-kg-lijn"
                imageClassName="p-4"
              />
            ) : (
              <HeroAside
                photo={asidePhoto}
                logoSrc={brandLogo}
                label={product.brand}
                priority
                sizes="(min-width: 1024px) 600px, 100vw"
                className="aspect-square"
              />
            )}
            <span className="absolute top-4 left-4 bg-kg-kalk px-2 py-1 font-mono text-[13px]">
              <ColourName value={selected.colorName} />
              {selected.ral ? ` · ${selected.ral}` : ""}
            </span>
          </div>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {product.images.length > 1
              ? product.images.slice(0, 10).map((image, index) => (
                  <button
                    key={image.url}
                    type="button"
                    onClick={() => setImageUrl(image.url)}
                    className={cn(
                      "border border-kg-lijn",
                      image.url === mainImage?.url && "outline outline-2 outline-offset-1 outline-kg-navy",
                    )}
                    aria-label={`Foto ${index + 1} van ${product.images.length}`}
                    aria-pressed={image.url === mainImage?.url}
                  >
                    <ProductPhoto
                      image={image}
                      alt={productAlt(product, `foto ${index + 1}`)}
                      sizes="120px"
                      bevel={null}
                      className="aspect-square"
                      imageClassName="p-1"
                    />
                  </button>
                ))
              : null}
            {product.images.length === 0
              ? product.colors.slice(0, 5).map((color) => (
                  <ColourTip key={color.sampleId} label={colourOptionText(color.name)}>
                    <button
                      type="button"
                      onClick={() => chooseColor(color.name)}
                      className={cn(
                        "relative aspect-square",
                        color.name === selected.colorName && "outline outline-2 outline-kg-navy",
                      )}
                      aria-label={colourOptionText(color.name)}
                    >
                      <span className="absolute inset-0" style={{ background: color.hex }} />
                    </button>
                  </ColourTip>
                ))
              : null}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <p className="font-mono text-[13px] text-kg-text-2">
            Art. {skuShort}
            {product.brand ? ` · ${product.brand}` : ""}
          </p>
          <h1 className="display-pdp">{heading ?? product.name}</h1>
          {reviews ? (
            <p className="font-mono text-[13px] text-kg-text-2">
              <a href={reviews.googleHref}>{reviews.google}</a>
              {reviews.webwinkelkeur ? (
                <>
                  {", "}
                  {reviews.webwinkelkeurHref ? (
                    <a href={reviews.webwinkelkeurHref}>{reviews.webwinkelkeur}</a>
                  ) : (
                    reviews.webwinkelkeur
                  )}
                </>
              ) : null}
            </p>
          ) : null}
          {product.slug === "vinyplus-rondkantpaneel-150-mm" || product.slug === "vinyplus-rondkantpaneel-150" ? (
            <p className="text-[15px]">
              <Link href="/merken/vinyplus">Alle VinyPlus gevelbekleding</Link>
            </p>
          ) : null}

          <div className="xl:hidden">
            <VatSwitch tone="light" compact />
          </div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[32px] leading-none font-bold">
                {canBuy ? (
                  <VatPrice
                    incl={centsToEuros(unit.inclCents)}
                    excl={unitExcl}
                    labeled={false}
                    suffix={` ${priceUnitSuffix({
                      saleUnit: product.saleUnit,
                      length: sheet ? "3050 × 1300 mm" : selected.length,
                      category: product.category,
                      name: product.name,
                    })}`}
                  />
                ) : (
                  "Prijs op aanvraag"
                )}
              </p>
              <p className="mt-1 text-[14px] text-kg-text-2">
                {canBuy ? (
                  <>
                    <VatLengthCaption length={sheet ? "3050 × 1300 mm" : selected.length} />
                    {priceM2Incl ? (
                      <>
                        {" · "}
                        <VatPrice incl={priceM2Incl} excl={priceM2Excl} labeled={false} suffix=" /m²" />
                      </>
                    ) : null}
                  </>
                ) : (
                  "Niet online te bestellen"
                )}
              </p>
              {canBuy ? (
                <p className="mt-2 text-[14px] text-kg-text-2">
                  <ShippingEstimate />
                </p>
              ) : null}
              <p className="kg-vat-excl mt-1 font-mono text-[13px] text-kg-navy">Op rekening voor zakelijke klanten</p>
            </div>
            <p className="text-right font-mono text-[13px]">
              <span className="block" style={{ color: status.color }}>
                {customerDeliveryLine({
                  category: product.category,
                  slug: product.slug,
                  inStock: selected.inStock,
                  stockText: selected.stockText,
                })}
              </span>
            </p>
          </div>

          {product.colors.length > 1 ? (
            <fieldset>
              <legend className="text-[17px] font-medium">
                <span className="sm:hidden">Kies je kleur · {colourOptionText(selected.colorName)}</span>
                <span className="hidden sm:inline">Kies je kleur · {product.colors.length} kleuren</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-1 sm:pt-8">
                {product.colors.map((color) => (
                  <ColourTip key={color.sampleId} label={colourOptionText(color.name)}>
                    <button
                      type="button"
                      onClick={() => chooseColor(color.name)}
                      className={cn(
                        "size-8",
                        color.name === selected.colorName && "outline outline-2 outline-offset-2 outline-kg-navy",
                      )}
                      style={{ background: color.hex }}
                      aria-label={colourOptionText(color.name)}
                      aria-pressed={color.name === selected.colorName}
                    />
                  </ColourTip>
                ))}
              </div>
            </fieldset>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            {showLength ? (
              <fieldset>
                <legend className="font-mono text-[13px] text-kg-text-2">Lengte</legend>
                <div className="mt-2 flex gap-2">
                  {lengths.map((value) => {
                    const active = selected.length === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setLength(value)}
                        className={cn(
                          "h-10 min-w-[110px] border px-3 font-mono text-[14px]",
                          active ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-transparent",
                        )}
                      >
                        {formatLengthMm(value)}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}
            <fieldset>
              <legend className="font-mono text-[13px] text-kg-text-2">Aantal</legend>
              <div className="mt-2 flex h-10 w-[130px] items-stretch border border-kg-lijn">
                <button type="button" className="grid w-10 place-items-center" onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="Minder">
                  −
                </button>
                <input
                  value={qty}
                  onChange={(event) => setQty(Math.max(1, Number(event.target.value) || 1))}
                  className="min-w-0 flex-1 border-x border-kg-lijn bg-kg-kalk text-center font-mono text-[14px]"
                  aria-label="Aantal"
                />
                <button type="button" className="grid w-10 place-items-center" onClick={() => setQty((n) => n + 1)} aria-label="Meer">
                  +
                </button>
              </div>
            </fieldset>
          </div>

          <div className="flex flex-col gap-2">
            {canBuy ? (
              <button
                type="button"
                onClick={() => onAdd()}
                disabled={!selected.inStock}
                aria-label="Voeg toe aan winkelwagen"
                className={cn(buttonVariants({ variant: "primary" }), "h-auto min-h-12 w-full whitespace-normal px-3 text-center leading-tight")}
              >
                {added
                  ? `Toegevoegd · ${cartLines} ${cartLines === 1 ? "regel" : "regels"}`
                  : (
                    <>
                      In winkelwagen · {qty} · <VatPrice incl={centsToEuros(unit.inclCents) * qty} labeled={false} />
                    </>
                  )}
              </button>
            ) : (
              <Link href="/offerte" className={cn(buttonVariants({ variant: "primary" }), "h-auto min-h-12 w-full whitespace-normal no-underline")}>
                Vraag de prijs
              </Link>
            )}
            <div className="grid grid-cols-2 gap-2">
              {product.sampleable ? (
                <SampleAddButton
                  sample={sampleColor}
                  label="Staal aanvragen · gratis"
                  variant="secondary"
                  size="default"
                  className="h-auto min-h-12 w-full whitespace-normal px-2 text-center leading-tight"
                />
              ) : (
                <Link
                  href="/stalen"
                  className={cn(buttonVariants({ variant: "secondary" }), "h-auto min-h-12 w-full whitespace-normal px-2 text-center leading-tight no-underline")}
                >
                  Staal aanvragen · gratis
                </Link>
              )}
              <Link
                href="/offerte"
                className={cn(buttonVariants({ variant: "secondary" }), "h-auto min-h-12 w-full whitespace-normal px-2 text-center leading-tight no-underline")}
              >
                Montage via offerte
              </Link>
            </div>
          </div>
          {added ? (
            <p className="font-mono text-[13px] text-kg-stock">
              Toegevoegd. <Link href="/winkelwagen">Naar winkelwagen</Link>
            </p>
          ) : (
            <p className="font-mono text-[13px] text-kg-text-2">
              {sheet ? "Hele plaat. Je zaagwerk doen wij niet." : "10 jaar garantie op kleur, volgens het merkvoorschrift."}
            </p>
          )}

          {showsGevelCompleetLink(product) ? <CompleteFacade panel={product} variant={selected} /> : null}
          {!sheet && (selected.panelsPerM2 ?? product.panelsPerM2 ?? 0) > 0 ? (
            <AreaCalculator
              panelsPerM2={selected.panelsPerM2 ?? product.panelsPerM2 ?? 0}
              lengthLabel={
                product.specs.find((spec) => /^lengte$/i.test(spec.label))?.value ||
                (selected.length ? formatLengthMm(selected.length) : "6.000 mm")
              }
              colourLabel={selected.colorName}
              unitIncl={canBuy ? selected.price : 0}
              assumedLength={
                !product.specs.some((spec) => /^lengte$/i.test(spec.label)) &&
                (Boolean(selected.lengthAssumed) || !selected.length)
              }
              onTake={(next) => setQty(next)}
              onOrder={(next) => onAdd(next)}
            />
          ) : null}
          {sheet ? (
            <SheetCalculator
              sheetM2={product.sheetM2}
              colourLabel={selected.colorName}
              unitIncl={canBuy ? selected.price : 0}
              onTake={(count) => setQty(count)}
              onOrder={(count) => onAdd(count)}
            />
          ) : null}

          <dl className="grid grid-cols-2 gap-x-4 border-y border-kg-lijn py-3 font-mono text-[14px]">
            {specs.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 py-1">
                <dt className="text-kg-text-2">{label}</dt>
                <dd>{label === "Kleur" ? <ColourName value={value} /> : value}</dd>
              </div>
            ))}
          </dl>

          <AdviceBlock />
        </div>
      </div>

      <section className="mt-16">
        <div className="flex flex-wrap gap-1">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "h-10 px-4 text-[14px] font-medium",
                tab === item.id ? "bg-kg-navy text-kg-kalk" : "text-kg-text-2",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="text-[15px] leading-[1.5] text-kg-text-2">
            {tab === "downloads" ? (
              product.downloads && product.downloads.length > 0 ? (
                <ul className="space-y-2">
                  {product.downloads.map((file) => (
                    <li key={file.href}>
                      <a href={file.href}>{file.label}</a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Voor dit artikel staat geen montagehandleiding of prestatieverklaring online.</p>
              )
            ) : tab === "omschrijving" ? (
              <DescriptionTab product={product} length={selected.length} sku={selected.sku} categoryName={categoryName} />
            ) : (
              <p>{tabCopy(sheet, tab)}</p>
            )}
          </div>
          <div className="border border-kg-lijn bg-white p-5 font-mono text-[14px]">
            <p className="font-medium">Levering en retour</p>
            <p className="mt-2 text-kg-text-2">
              {deliveryNote
                ? `${deliveryNote} `
                : "Indicatie bij voorraad: max. 3 werkdagen. Kozijnen: 4 weken. De levertijd bevestigen we na bestelling. "}
              Retour binnen 14 dagen als het artikel ongewijzigd is.{" "}
              {sheet ? "Wij zagen de plaat niet. " : "Panelen op maat zijn uitgesloten. "}
              Zie{" "}
              <Link href="/verzenden-retour">verzenden en retour</Link>.
            </p>
          </div>
        </div>
      </section>

      {product.category === "gevelbekleding" ? <KozijnPassenBlock plain /> : null}

      {cladding ? (
        <MatchingAccessories panel={product} companions={companions} colorName={selected.colorName} />
      ) : product.category === "gevelbekleding" && related.length > 0 ? (
        <RelatedProfiles related={related} />
      ) : related.length > 0 ? (
        <section className="mt-16 mb-8">
          <h2 className="text-[22px] font-bold tracking-[-0.03em]">Hoort erbij</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.slice(0, 4).map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <div data-kg-dock="" className="sticky bottom-0 z-30 -mx-6 mt-10 flex gap-2 border-t border-kg-lijn bg-white px-6 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => (canBuy ? onAdd() : router.push("/offerte"))}
          disabled={canBuy && !selected.inStock}
          aria-label={canBuy ? "Voeg toe aan winkelwagen" : undefined}
          className={cn(buttonVariants({ variant: "primary" }), "h-auto min-h-12 min-w-0 flex-1 whitespace-normal px-2 text-center leading-tight")}
        >
          {canBuy ? (
            added ? `Toegevoegd · ${cartLines} ${cartLines === 1 ? "regel" : "regels"}` : `In winkelwagen · ${qty}`
          ) : (
            "Vraag de prijs"
          )}
        </button>
        {product.sampleable ? (
          <SampleAddButton
            sample={sampleColor}
            label="Staal aanvragen · gratis"
            variant="secondary"
            size="default"
            className="h-auto min-h-12 shrink-0 whitespace-normal px-2 text-center leading-tight"
          />
        ) : null}
      </div>
      {cladding ? (
        <ForgetDrawer
          open={forgetOpen}
          onOpenChange={setForgetOpen}
          panel={product}
          companions={companions}
          colorName={selected.colorName}
        />
      ) : null}
    </div>
  );
}

function DescriptionTab({
  product,
  length,
  sku,
  categoryName,
}: {
  product: Product;
  length: string;
  sku: string;
  categoryName: string;
}) {
  const view = productDescriptionView({
    description: product.description ?? "",
    workingWidthMm: product.workingWidthMm,
    length,
    specs: product.specs,
    colors: product.colors.map((color) => color.name),
    brand: product.brand,
    skus: sku ? [sku] : [],
    categoryName,
  });
  if (!view.prose && view.rows.length === 0) return <p>Geen omschrijving bij dit artikel.</p>;
  return (
    <div>
      {view.prose ? <p className="mb-4">{view.prose}</p> : null}
      {view.rows.length > 0 ? (
        <table className="w-full border-collapse text-[15px]">
          <tbody>
            {view.rows.map((row) => (
              <tr key={row.label} className="border-b border-[#DDD9D0]">
                <th className="w-[42%] py-2 pr-4 text-left font-mono text-[13px] font-normal text-[#4A5568]">{row.label}</th>
                <td className="py-2 text-kg-navy">{row.label === "Kleuren" ? <ColourName value={row.value} /> : row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}

function RelatedProfiles({ related }: { related: Product[] }) {
  const noodzakelijk = related.filter((item) => profileRole(item) === "noodzakelijk");
  const aanbevolen = related.filter((item) => profileRole(item) !== "noodzakelijk");
  const groups = [
    { title: "Noodzakelijk", items: noodzakelijk },
    { title: "Aanbevolen", items: aanbevolen },
  ].filter((group) => group.items.length > 0);
  if (!groups.length) return null;
  return (
    <div className="mt-16 mb-8 space-y-10">
      {groups.map((group) => (
        <section key={group.title}>
          <h2 className="text-[22px] font-bold tracking-[-0.03em]">{group.title}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {group.items.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
