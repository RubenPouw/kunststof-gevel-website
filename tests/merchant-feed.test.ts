import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { getDefaultVariant } from "../src/lib/catalog/helpers.ts";
import type { Product, ProductVariant } from "../src/lib/catalog/types.ts";
import { FEED_ORIGIN_FALLBACK, feedSiteOrigin } from "../src/lib/feeds/origin.ts";
import { MERCHANT_FEED_PATHS } from "../src/lib/feeds/paths.ts";
import {
  buildMerchantFeed,
  FEED_CACHE_CONTROL,
  isMontageService,
  isNonSaleSample,
  merchantAvailability,
  merchantPrice,
  renderGoogleRss,
  renderProductsCsv,
  validGtin,
  xmlWellFormed,
} from "../src/lib/feeds/merchant.ts";
import { ROBOTS_DISALLOW, robotsPolicy } from "../src/lib/seo/robots-policy.ts";
import { lookupRedirect, resolveNavigation } from "../src/lib/seo/redirects.ts";
import { productJsonLd, schemaAvailability } from "../src/lib/seo/schema.ts";
import sitemap from "../src/app/sitemap.ts";

const ORIGIN = "https://kunststofgevel-website.onrender.com";
const FORBIDDEN = /eko\s*4u|eko4u|\beko\b|milinboard|milin\s*board|\bmilin\b|cavemen|duafort|canexel|linerio|wonderboard/i;

function variant(partial: Partial<ProductVariant> = {}): ProductVariant {
  return {
    sku: "KER-1",
    skuFromCatalog: true,
    ean: "",
    colorName: "Wit",
    hex: "#F4F1EA",
    length: "6 m",
    price: 106.72,
    inStock: true,
    colorFamily: "licht",
    sampleId: "staal",
    shopifyVariantId: "gid://shopify/ProductVariant/55001",
    ...partial,
  };
}

function product(partial: Partial<Product> & Pick<Product, "slug" | "name">): Product {
  const variants = partial.variants ?? [variant()];
  return {
    slug: partial.slug,
    name: partial.name,
    vendor: "Keralit",
    brand: "Keralit",
    brandSlug: "keralit",
    category: "gevelbekleding",
    description: "Kunststof geveldeel.",
    specs: [],
    relatedSlugs: [],
    variants,
    price: variants[0]?.price ?? 0,
    inStock: true,
    meta: "",
    palette: [],
    colors: [],
    length: variants[0]?.length ?? "",
    images: [{ url: "https://cdn.example/foto.jpg", alt: partial.name }],
    profileType: "sponning",
    sampleable: false,
    source: "shopify",
    priceBasis: "length-incl",
    ...partial,
    variants,
  };
}

const panel = product({
  slug: "keralit-sponning-143",
  name: "Keralit sponning 143",
  description:
    "<p>Sponningdeel &amp; profiel — wit.</p> Inkoopprijs blijft intern. Levering per lengte.",
  productGroup: "gevelpaneel",
  workingWidthMm: 143,
  specs: [{ label: "Dikte", value: "17 mm" }],
  images: [
    { url: "https://cdn.example/keralit.jpg", alt: "Keralit" },
    { url: "https://cdn.example/keralit-2.jpg", alt: "Detail" },
  ],
  variants: [
    variant({
      sku: "KER-WIT-6",
      ean: "8712345678906",
      price: 106.72,
      inStock: true,
      length: "6 m",
      popular: true,
      shopifyVariantId: "gid://shopify/ProductVariant/55001",
    }),
    variant({
      sku: "KER-WIT-3",
      price: 46.9,
      inStock: false,
      length: "3 m",
      popular: false,
      shopifyVariantId: "gid://shopify/ProductVariant/55002",
    }),
  ],
});

const products: Product[] = [
  panel,
  product({
    slug: "milinboard-overzetvensterbank-380-mm",
    name: "Milinboard overzetvensterbank 380 mm",
    vendor: "Milin",
    brand: "Milinboard",
    brandSlug: "milinboard",
    category: "vensterbanken",
    description: "Kunststof overzetvensterbank van Milinboard.",
    profileType: "vensterbank",
    variants: [
      variant({
        sku: "0755-380",
        price: 121.4,
        length: "stuk",
        shopifyVariantId: "gid://shopify/ProductVariant/77001",
      }),
    ],
  }),
  product({
    slug: "afwerkprofiel-20",
    name: "Afwerkprofiel 20 mm",
    vendor: "Eko",
    brand: "Eko4u",
    brandSlug: "eko4u",
    category: "kozijnafwerking",
    description: "Eko4u profiel voor het kozijn.",
    profileType: "profiel",
    variants: [
      variant({
        sku: "PR-20",
        price: 19.95,
        length: "stuk",
        colorName: "Standaard",
        shopifyVariantId: "gid://shopify/ProductVariant/88001",
      }),
    ],
  }),
  product({
    slug: "profex-startprofiel-3m",
    name: "Profex Startprofiel 3 m",
    vendor: "Profex",
    brand: "Profex",
    brandSlug: "profex",
    category: "montage",
    productGroup: "afwerkprofiel",
    profileType: "profiel",
    variants: [
      variant({
        sku: "PX-ST3",
        price: 9.95,
        length: "3 m",
        colorName: "Standaard",
        shopifyVariantId: "gid://shopify/ProductVariant/3001",
      }),
    ],
  }),
  product({
    slug: "zonder-foto",
    name: "Paneel zonder foto",
    images: [],
    variants: [variant({ sku: "GEEN-FOTO", shopifyVariantId: "gid://shopify/ProductVariant/1001", image: undefined })],
  }),
  product({
    slug: "zonder-prijs",
    name: "Paneel zonder prijs",
    variants: [variant({ sku: "GEEN-PRIJS", price: 0, shopifyVariantId: "gid://shopify/ProductVariant/1002" })],
  }),
  product({
    slug: "montage-door-ons",
    name: "Montage door ons",
    category: "montage",
    description: "Plaatsing per m2, los van het materiaal.",
    variants: [variant({ sku: "MONTAGE", price: 200, length: "stuk", shopifyVariantId: "gid://shopify/ProductVariant/1003" })],
  }),
  product({
    slug: "keralit-kleurstaal-antraciet",
    name: "Keralit kleurstaal antraciet",
    tags: ["kleurstaal"],
    variants: [variant({ sku: "STAAL-1", price: 2.5, length: "stuk", shopifyVariantId: "gid://shopify/ProductVariant/1004" })],
  }),
  product({
    slug: "staalversterking-kozijn",
    name: "Staalversterking kozijnprofiel",
    category: "kozijnafwerking",
    profileType: "profiel",
    variants: [variant({ sku: "STV-1", price: 12.5, length: "stuk", shopifyVariantId: "gid://shopify/ProductVariant/4001" })],
  }),
  product({
    slug: "linerio-paneel",
    name: "Linerio paneel",
    brand: "Linerio",
    brandSlug: "linerio",
    vendor: "Linerio",
  }),
  product({
    slug: "concept-paneel",
    name: "Concept paneel",
    tags: ["draft"],
  }),
  product({
    slug: "statische-fallback",
    name: "Statische fallback",
    source: "static",
    priceBasis: undefined,
  }),
  product({
    slug: "potdeksel-177",
    name: "Duafort potdeksel 177 mm",
    vendor: "Duafort",
    brand: "Duafort",
    brandSlug: "duafort",
    variants: [variant({ sku: "DF-177", price: 80, shopifyVariantId: "gid://shopify/ProductVariant/5001" })],
  }),
  product({
    slug: "verzendkosten",
    name: "Verzendkosten",
  }),
  product({
    slug: "hpl-plaat-wit",
    name: "HPL plaat wit",
    brand: "HPL",
    brandSlug: "hpl",
    category: "hpl-platen",
    saleUnit: "sheet",
    variants: [variant({ sku: "HPL-WIT", price: 89, length: "stuk", shopifyVariantId: "gid://shopify/ProductVariant/6001" })],
  }),
  product({
    slug: "rvs-schroeven",
    name: "RVS schroeven 100 stuks",
    category: "montage",
    profileType: "overig",
    specs: [{ label: "Gewicht", value: "0,4 kg" }],
    variants: [variant({ sku: "SCH-100", price: 8.5, length: "stuk", shopifyVariantId: "gid://shopify/ProductVariant/6002" })],
  }),
  product({
    slug: "ongeldige-gtin",
    name: "Profiel met ongeldige GTIN",
    variants: [
      variant({
        sku: "PR-GTIN",
        ean: "12345",
        price: 15,
        length: "stuk",
        shopifyVariantId: "gid://shopify/ProductVariant/6003",
      }),
    ],
  }),
  product({
    slug: "keralit-zonder-id",
    name: "Keralit zonder artikelnummer",
    variants: [
      variant({
        sku: "KERALIT-ZONDER-ID-1",
        skuFromCatalog: false,
        ean: "",
        price: 30,
        length: "stuk",
        shopifyVariantId: undefined,
      }),
    ],
  }),
  product({
    slug: "keralit-via-milin",
    name: "Keralit potdeksel 177",
    vendor: "Milin",
    brand: "Keralit",
    brandSlug: "keralit",
    variants: [variant({ sku: "KER-POT", price: 99, shopifyVariantId: "gid://shopify/ProductVariant/6004" })],
  }),
  product({
    slug: "relatief-beeld",
    name: "Paneel met relatief beeld",
    images: [{ url: "/fotos/paneel.jpg", alt: "Paneel" }],
    variants: [variant({ sku: "REL-1", price: 40, length: "stuk", shopifyVariantId: "gid://shopify/ProductVariant/6005" })],
  }),
  product({
    slug: "alleen-svg",
    name: "Paneel met svg",
    images: [{ url: "https://cdn.example/paneel.svg", alt: "Paneel" }],
    variants: [variant({ sku: "SVG-1", price: 41, length: "stuk", shopifyVariantId: "gid://shopify/ProductVariant/6006" })],
  }),
  product({
    slug: "a".repeat(60),
    name: "Lange slug",
    variants: [variant({ sku: "LANG-1", price: 11, length: "stuk", shopifyVariantId: "gid://shopify/ProductVariant/6007" })],
  }),
  product({
    slug: "volschuim-afwerkprofiel-20x6",
    name: "Volschuim afwerkprofiel 20x6 mm",
    vendor: "",
    brand: "",
    brandSlug: "",
    category: "kozijnafwerking",
    description:
      "De Volschuim afwerkprofiel 20x6 mm van is een volschuim profiel voor kozijn- en ramenafwerking. Product: Volschuim afwerkprofiel 20x6 mm Merk: Categorie: Kozijnafwerking Afmeting: 20x6 mm",
    variants: [
      variant({
        sku: "02620150",
        ean: "",
        price: 12.5,
        length: "stuk",
        colorName: "Standaard",
        shopifyVariantId: "gid://shopify/ProductVariant/91001",
      }),
    ],
  }),
  product({
    slug: "stoelprofiel-8mm",
    name: "Stoelprofiel 8mm",
    vendor: "Heering",
    brand: "Heering",
    brandSlug: "heering",
    category: "kozijnafwerking",
    description:
      "De Stoelprofiel 8mm van Heering is een kunststof profiel. Onderdeel van het Heering-assortiment. Product: Stoelprofiel 8mm Merk: Heering Categorie: Kunststof profielen",
    variants: [
      variant({
        sku: "02835030",
        price: 14,
        length: "stuk",
        colorName: "Standaard",
        shopifyVariantId: "gid://shopify/ProductVariant/91003",
      }),
    ],
  }),
  product({
    slug: "canexel-gevelpaneel",
    name: "Canexel gevelpaneel",
    vendor: "Canexel",
    brand: "Canexel",
    brandSlug: "canexel",
    category: "gevelbekleding",
    productGroup: "gevelpaneel",
    description:
      "De Canexel gevelpaneel van Milin is een paneel voor de gevel. Onderdeel van het Duafort-assortiment. Merk: Linerio Categorie: Gevelbekleding. Niet van Eko4u, Eko, Wonderboard of Cavemen.",
    variants: [
      variant({
        sku: "CX-1",
        price: 55,
        length: "stuk",
        colorName: "Standaard",
        shopifyVariantId: "gid://shopify/ProductVariant/91002",
      }),
    ],
  }),
];

function feedText(item: { title: string; description: string; brand?: string; productType: string }) {
  return `${item.title}\n${item.description}\n${item.brand ?? ""}\n${item.productType}`;
}

test("de feed telt items, uitsluitingen en een steekproef van vijf", () => {
  const feed = buildMerchantFeed(products, { origin: ORIGIN });
  assert.equal(feed.origin, ORIGIN);
  assert.equal(feed.stats.productsIn, products.length);
  assert.equal(feed.stats.items, feed.items.length);
  assert.equal(feed.stats.excluded, feed.exclusions.length);
  assert.equal(
    Object.values(feed.stats.excludedByReason).reduce((sum, count) => sum + count, 0),
    feed.stats.excluded,
  );

  const reasons = (slug: string) => feed.exclusions.filter((row) => row.slug === slug).map((row) => row.reason);
  assert.deepEqual(reasons("zonder-foto"), ["geen-foto"]);
  assert.deepEqual(reasons("zonder-prijs"), ["geen-prijs"]);
  assert.deepEqual(reasons("montage-door-ons"), ["montagedienst"]);
  assert.deepEqual(reasons("keralit-kleurstaal-antraciet"), ["staal"]);
  assert.deepEqual(reasons("linerio-paneel"), ["niet-publiek"]);
  assert.deepEqual(reasons("concept-paneel"), ["niet-publiek"]);
  assert.deepEqual(reasons("statische-fallback"), ["geen-prijs"]);
  assert.deepEqual(reasons("verzendkosten"), ["niet-publiek"]);
  assert.equal(feed.items.some((item) => item.link.includes("zonder-foto")), false);
  assert.equal(feed.items.some((item) => item.link.includes("kleurstaal")), false);

  assert.equal(isMontageService(products.find((item) => item.slug === "montage-door-ons")!), true);
  assert.equal(isMontageService(products.find((item) => item.slug === "profex-startprofiel-3m")!), false);
  assert.equal(isNonSaleSample(products.find((item) => item.slug === "keralit-kleurstaal-antraciet")!), true);
  assert.equal(isNonSaleSample(products.find((item) => item.slug === "staalversterking-kozijn")!), false);

  const sample = feed.items.slice(0, 5);
  assert.equal(sample.length, 5);
  assert.deepEqual(
    sample.map((item) => item.id),
    ["55001", "55002", "77001", "88001", "3001"],
  );
  for (const item of sample) {
    assert.ok(item.title.length > 0 && item.title.length <= 150, item.id);
    assert.ok(item.description.length > 0 && item.description.length <= 5000, item.id);
    assert.equal(item.link.startsWith(`${ORIGIN}/producten/`), true, item.id);
    assert.match(item.price, /^\d+\.\d{2} EUR$/, item.id);
    assert.ok(item.availability === "in_stock" || item.availability === "out_of_stock", item.id);
    assert.equal(item.condition, "new", item.id);
    assert.equal(item.imageLink.startsWith("https://"), true, item.id);
    assert.equal(item.title.includes("—") || item.description.includes("—"), false, item.id);
    assert.equal(feedText(item).match(FORBIDDEN), null, item.id);
    assert.equal(item.description.toLowerCase().includes("inkoop"), false, item.id);
  }

  const six = sample[0]!;
  const three = sample[1]!;
  assert.equal(six.price, "106.72 EUR");
  assert.equal(six.availability, "in_stock");
  assert.equal(six.gtin, "8712345678906");
  assert.equal(six.mpn, "KER-WIT-6");
  assert.equal(six.identifierExists, true);
  assert.equal(six.brand, "Keralit");
  assert.equal(six.itemGroupId, "keralit-sponning-143");
  assert.equal(six.title, "Keralit sponning 143, Wit, 6 m");
  assert.equal(six.description, "Sponningdeel & profiel - wit. Levering per lengte.");
  assert.equal(six.imageLink, "https://cdn.example/keralit.jpg");
  assert.deepEqual(six.additionalImageLinks, ["https://cdn.example/keralit-2.jpg"]);
  assert.equal(six.productType, "Gevelbekleding > Gevelpanelen > Keralit");
  assert.equal(six.googleProductCategory, "503775");
  assert.equal(six.productLength, "600 cm");
  assert.equal(six.productWidth, "14.3 cm");
  assert.equal(six.productHeight, "1.7 cm");
  assert.equal(six.customLabel0, "Gevelbekleding");
  assert.equal(six.customLabel1, "Keralit");
  assert.equal(six.customLabel2, "75 tot 150");
  assert.equal(three.price, "46.90 EUR");
  assert.equal(three.availability, "out_of_stock");
  assert.equal(three.gtin, undefined);
  assert.equal(three.productLength, "300 cm");
  assert.equal(three.customLabel2, "25 tot 75");

  const bank = sample[2]!;
  assert.equal(bank.brand, undefined);
  assert.equal(bank.title, "Overzetvensterbank 380 mm");
  assert.equal(bank.description, "Kunststof overzetvensterbank.");
  assert.equal(bank.link, `${ORIGIN}/producten/overzetvensterbank-380-mm`);
  assert.equal(bank.itemGroupId, "overzetvensterbank-380-mm");
  assert.equal(bank.customLabel1, "zonder merk");

  const eko = sample[3]!;
  assert.equal(eko.brand, undefined);
  assert.equal(eko.title, "Afwerkprofiel 20 mm");
  assert.equal(eko.description, "Profiel voor het kozijn.");
  assert.equal(eko.customLabel1, "zonder merk");

  const start = sample[4]!;
  assert.equal(start.brand, "Profex");
  assert.equal(start.price, "9.95 EUR");
  assert.equal(start.productType, "Hulpstukken > Afwerkprofielen > Profex");
  assert.equal(start.googleProductCategory, "115");
  assert.equal(start.productLength, "300 cm");
  assert.equal(start.customLabel0, "Hulpstukken");
  assert.equal(start.customLabel2, "tot 25");

  const byId = new Map(feed.items.map((item) => [item.id, item]));
  assert.equal(byId.get("6001")?.productLength, "305 cm");
  assert.equal(byId.get("6001")?.productWidth, "130 cm");
  assert.equal(byId.get("6001")?.productHeight, "0.6 cm");
  assert.equal(byId.get("6002")?.shippingWeight, "0.4 kg");
  assert.equal(byId.get("6003")?.gtin, undefined);
  assert.equal(byId.get("6003")?.mpn, "PR-GTIN");
  assert.equal(byId.get("6003")?.identifierExists, true);
  assert.equal(byId.get("keralit-zonder-id-1")?.identifierExists, false);
  assert.equal(byId.get("keralit-zonder-id-1")?.mpn, undefined);
  assert.equal(byId.get("6004")?.brand, "Keralit");
  assert.equal(byId.get("6005")?.imageLink, `${ORIGIN}/fotos/paneel.jpg`);
  assert.equal(byId.get("5001")?.title, "Potdeksel 177 mm");
  assert.equal(byId.get("5001")?.brand, undefined);
  const long = feed.items.find((item) => item.link.includes("/producten/aaaa"));
  assert.ok(long);
  assert.equal(long.itemGroupId.length <= 50, true);

  assert.equal(feed.stats.milinBrandOmitted, 1);
  assert.equal(feed.stats.milinWithCustomerBrand, 1);
  assert.equal(feed.stats.otherForbiddenBrandOmitted, 3);
  assert.equal(feed.stats.withGtin, 1);
  assert.equal(feed.stats.outOfStock, 1);
  assert.equal(feed.stats.withWeight, 1);
  assert.equal(feed.stats.svgImages, 1);
  assert.equal(feed.stats.identifierMissing, 6);
  assert.equal(new Set(feed.items.map((item) => item.id)).size, feed.items.length);

  for (const item of feed.items) {
    assert.equal(feedText(item).match(FORBIDDEN), null, item.id);
    assert.equal(item.description.toLowerCase().includes("inkoop"), false, item.id);
  }
});

test("een item zonder vendor verliest de lege merkzin en houdt identifier_exists kloppend", () => {
  const feed = buildMerchantFeed(products, { origin: ORIGIN });
  const plain = feed.items.find((item) => item.id === "91001");
  const heering = feed.items.find((item) => item.id === "91003");
  assert.ok(plain);
  assert.ok(heering);

  assert.equal(plain.brand, undefined);
  assert.equal(plain.mpn, "02620150");
  assert.equal(plain.gtin, undefined);
  assert.equal(plain.identifierExists, false);
  assert.equal(plain.customLabel1, "zonder merk");
  assert.equal(
    plain.description,
    "De Volschuim afwerkprofiel 20x6 mm is een volschuim profiel voor kozijn- en ramenafwerking. Product: Volschuim afwerkprofiel 20x6 mm Categorie: Kozijnafwerking Afmeting: 20x6 mm",
  );
  assert.equal(/merk\s*:/i.test(plain.description), false);
  assert.equal(plain.description.includes("van is"), false);

  assert.equal(heering.brand, "Heering");
  assert.equal(heering.identifierExists, true);
  assert.equal(
    heering.description,
    "De Stoelprofiel 8mm van Heering is een kunststof profiel. Onderdeel van het Heering-assortiment. Product: Stoelprofiel 8mm Merk: Heering Categorie: Kunststof profielen",
  );

  const xml = renderGoogleRss(feed);
  const block = xml.split("<item>").find((part) => part.includes("<g:id>91001</g:id>"));
  assert.ok(block);
  assert.equal(block.includes("<g:brand>"), false);
  assert.match(block, /<g:mpn>02620150<\/g:mpn>/);
  assert.match(block, /<g:identifier_exists>no<\/g:identifier_exists>/);
  assert.equal(block.includes("van is"), false);
  assert.equal(/Merk\s*:/.test(block), false);

  const csv = renderProductsCsv(feed);
  const row = csv.split("\n").find((line) => line.startsWith('"91001"'));
  assert.ok(row);
  assert.match(row, /"02620150"/);
  assert.match(row, /,"no",/);
  assert.equal(row.includes("van is"), false);
  assert.equal(/Merk\s*:/.test(row), false);
});

test("titel, omschrijving, brand en product_type bevatten geen verboden merknamen", () => {
  const feed = buildMerchantFeed(products, { origin: ORIGIN });
  const banned = feed.items.find((item) => item.id === "91002");
  assert.ok(banned);
  assert.equal(banned.brand, undefined);
  assert.equal(banned.title, "Gevelpaneel");
  assert.equal(banned.productType, "Gevelbekleding > Gevelpanelen");
  assert.equal(banned.identifierExists, false);
  assert.equal(
    banned.description,
    "De gevelpaneel is een paneel voor de gevel. Categorie: Gevelbekleding.",
  );
  for (const item of feed.items) {
    assert.equal(feedText(item).match(FORBIDDEN), null, `${item.id}: ${feedText(item)}`);
  }
});

test("JSON-LD prijs en beschikbaarheid zijn dezelfde als het feed-item", () => {
  const feed = buildMerchantFeed([panel], { origin: ORIGIN });
  const data = productJsonLd(panel, "Gevelbekleding");
  const chosen = getDefaultVariant(panel);
  const offers = data.offers as { price: string; availability: string };
  const main = feed.items.find((item) => item.id === "55001");
  assert.ok(main);
  assert.equal(offers.price, chosen.price.toFixed(2));
  assert.equal(main.price, merchantPrice(chosen.price));
  assert.equal(main.price, `${offers.price} EUR`);
  assert.equal(offers.availability, schemaAvailability(chosen.inStock));
  assert.equal(main.availability, merchantAvailability(chosen.inStock));
  assert.equal(main.availability, "in_stock");

  const rows = data.hasVariant as { offers: { price: string; availability: string } }[];
  assert.equal(rows.length, 2);
  assert.equal(rows[1]?.offers.price, "46.90");
  assert.equal(rows[1]?.offers.availability, "https://schema.org/OutOfStock");
  assert.equal(feed.items[1]?.price, "46.90 EUR");
  assert.equal(feed.items[1]?.availability, "out_of_stock");
});

test("RSS is geldige XML en de CSV heeft dezelfde items", () => {
  const feed = buildMerchantFeed(products, { origin: ORIGIN });
  const xml = renderGoogleRss(feed);
  assert.equal(xmlWellFormed(xml), null);
  assert.match(xml, /xmlns:g="http:\/\/base\.google\.com\/ns\/1\.0"/);
  assert.equal(xml.split("<item>").length - 1, feed.items.length);
  assert.equal(xml.includes("<g:sale_price>"), false);
  assert.equal(xml.includes("—"), false);
  assert.equal(xml.includes("–"), false);
  assert.equal(/inkoop/i.test(xml), false);
  assert.match(xml, /<g:identifier_exists>no<\/g:identifier_exists>/);
  assert.equal(xml.includes("<g:brand></g:brand>"), false);
  assert.equal(xmlWellFormed('<?xml version="1.0"?><rss><item></rss>'), "sluit rss, verwacht item");

  const csv = renderProductsCsv(feed);
  const lines = csv.trim().split("\n");
  assert.equal(lines.length, feed.items.length + 1);
  assert.match(lines[0] ?? "", /"id","item_group_id","title"/);
  assert.match(csv, /106\.72 EUR/);
});

test("basis-URL, cache, sitemap en robots laten de feed publiek", async () => {
  assert.equal(feedSiteOrigin(undefined), FEED_ORIGIN_FALLBACK);
  assert.equal(feedSiteOrigin("https://www.kunststof-gevel.nl/pad"), "https://www.kunststof-gevel.nl");
  assert.equal(feedSiteOrigin("geen-url"), FEED_ORIGIN_FALLBACK);
  assert.equal(FEED_CACHE_CONTROL, "public, max-age=3600, s-maxage=3600");
  assert.equal(validGtin("8712345678906"), "8712345678906");
  assert.equal(validGtin("8712345678900"), undefined);
  assert.equal(validGtin(""), undefined);

  const feedNav = resolveNavigation({
    host: "kunststofgevel-website.onrender.com",
    pathname: "/feeds/google.xml",
    search: "",
  });
  assert.equal(feedNav.action, "next");
  assert.equal(feedNav.noindex, false);
  const preview = resolveNavigation({
    host: "kunststofgevel-website.onrender.com",
    pathname: "/contact",
    search: "",
  });
  assert.equal(preview.noindex, true);
  assert.equal(lookupRedirect("/feeds/products.csv").to, "/feeds/products.csv");

  for (const path of MERCHANT_FEED_PATHS) {
    assert.equal(
      ROBOTS_DISALLOW.some((rule) => path === rule || path.startsWith(rule)),
      false,
      path,
    );
  }
  const rules = robotsPolicy("www.kunststof-gevel.nl").rules;
  const list = Array.isArray(rules) ? rules : [rules];
  for (const rule of list) {
    assert.equal(rule.allow, "/");
    assert.equal((rule.disallow ?? []).some((path) => String(path).startsWith("/feeds")), false);
  }

  const sitemapSource = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");
  assert.equal(sitemapSource.includes("/feeds/"), false);
  const entries = await sitemap();
  assert.equal(entries.some((entry) => entry.url.includes("/feeds/")), false);

  const revalidate = readFileSync(new URL("../src/lib/catalog/revalidate.ts", import.meta.url), "utf8");
  assert.match(revalidate, /clearMerchantFeedCache/);
  const xmlRoute = readFileSync(new URL("../src/app/feeds/google.xml/route.ts", import.meta.url), "utf8");
  const csvRoute = readFileSync(new URL("../src/app/feeds/products.csv/route.ts", import.meta.url), "utf8");
  assert.match(xmlRoute, /FEED_CACHE_CONTROL/);
  assert.match(csvRoute, /text\/csv/);
});
