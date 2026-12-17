import { getDefaultVariant } from "@/lib/catalog/helpers";
import type { Product } from "@/lib/catalog/types";
import { FREE_SHIPPING_FROM, SHIPPING_FLAT } from "@/lib/format";
import { footerSocial, site } from "@/lib/site";

export function absoluteUrl(path: string) {
  if (path === "/") return `${site.origin}/`;
  return `${site.origin}${path.startsWith("/") ? path : `/${path}`}`;
}

export function organizationJsonLd() {
  const logoUrl = `${site.origin}/brand/logo-primary.svg`;
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "HomeAndConstructionBusiness", "LocalBusiness"],
    "@id": `${site.origin}/#organization`,
    name: site.name,
    legalName: site.company,
    alternateName: "Pouw Online Group",
    url: `${site.origin}/`,
    telephone: site.phoneE164,
    email: site.email,
    vatID: site.btw,
    taxID: site.kvk,
    identifier: {
      "@type": "PropertyValue",
      name: "KvK",
      value: site.kvk,
    },
    logo: {
      "@type": "ImageObject",
      url: logoUrl,
    },
    image: `${site.origin}/brand/avatar.svg`,
    description: site.description,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.officeStreet,
      postalCode: site.officePostalCode,
      addressLocality: site.officeCity,
      addressCountry: "NL",
    },
    location: {
      "@type": "Store",
      name: "Showroom en afhaalpunt Hedel",
      address: {
        "@type": "PostalAddress",
        streetAddress: site.street,
        postalCode: site.postalCode,
        addressLocality: site.city,
        addressCountry: "NL",
      },
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "17:00",
      },
    ],
    areaServed: "NL",
    sameAs: footerSocial.flatMap((item) => (item.href ? [item.href] : [])),
  };
}

export function webPageJsonLd(input: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
  };
}

export function collectionPageJsonLd(input: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    isPartOf: {
      "@type": "WebSite",
      name: site.name,
      url: `${site.origin}/`,
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Zichtbare linksyntax `[label](/pad)` wordt platte tekst in JSON-LD. */
export function faqPlainText(text: string) {
  return text.replace(/\[([^\]]+)\]\((\/[^)\s]+)\)/g, "$1");
}

/** Alleen de vragen die de pagina ook toont. Een lege lijst geeft geen FAQPage-blok. */
export function faqJsonLd(faqs: readonly { q: string; a: string }[]) {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faqPlainText(faq.a) },
    })),
  };
}

/**
 * Zelfde voorraadsignaal als de Merchant-feed: Shopify availableForSale, geen getal.
 * in_stock hoort bij InStock, out_of_stock bij OutOfStock.
 * Een statische fallback zonder Shopify-prijs krijgt geen offer, dus ook geen availability.
 */
export function schemaAvailability(inStock: boolean) {
  return inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";
}

function offerJsonLd(price: number, url: string, inStock: boolean) {
  const amount = price.toFixed(2);
  return {
    "@type": "Offer",
    url,
    priceCurrency: "EUR",
    price: amount,
    availability: schemaAvailability(inStock),
    itemCondition: "https://schema.org/NewCondition",
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: amount,
      priceCurrency: "EUR",
      valueAddedTaxIncluded: true,
    },
    shippingDetails: {
      "@type": "OfferShippingDetails",
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "NL" },
      shippingRate: {
        "@type": "ShippingRateSettings",
        shippingRate: { "@type": "MonetaryAmount", value: SHIPPING_FLAT, currency: "EUR" },
        freeShippingThreshold: { "@type": "MonetaryAmount", value: FREE_SHIPPING_FROM, currency: "EUR" },
      },
    },
  };
}

/** SKU uit de catalogus. Een verzonnen handle-SKU (geen Shopify-SKU) telt niet. */
export function catalogSku(product: Product, variant: { sku: string; skuFromCatalog?: boolean } | undefined) {
  if (!variant) return undefined;
  if (variant.skuFromCatalog === false) return undefined;
  const sku = variant.sku.trim();
  if (!sku) return undefined;
  if (variant.skuFromCatalog === true) return sku;
  const stem = product.slug.toUpperCase().replace(/[^A-Z0-9-]+/g, "-");
  if (new RegExp(`^${stem}-\\d+$`).test(sku)) return undefined;
  return sku;
}

/** Echte Shopify-variantprijs, inclusief btw. Geen statische of herberekende fallback. */
export function shopifyOfferPrice(product: Product, price: number) {
  if (product.source !== "shopify" || product.priceBasis !== "length-incl") return null;
  if (!(price > 0)) return null;
  return price;
}

export function productJsonLd(
  product: Product,
  categoryName: string,
  options?: {
    name?: string;
    description?: string;
    properties?: { name: string; value: string }[];
    /** De productpagina toont het merk bij het artikelnummer. Zet uit als dat niet zo is. */
    includeBrand?: boolean;
  },
) {
  const variant = getDefaultVariant(product);
  const url = absoluteUrl(`/producten/${product.slug}`);
  const images = product.images.map((image) => image.url).filter(Boolean);
  const priced = product.variants.filter((item) => shopifyOfferPrice(product, item.price) != null);
  const name = (options?.name ?? product.name).replace(/\s*\|.*$/, "").trim();
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": priced.length > 1 ? "ProductGroup" : "Product",
    name,
    description: options?.description ?? product.description,
    url,
    category: categoryName,
  };
  const sku = catalogSku(product, variant);
  if (sku) data.sku = sku;
  if (options?.includeBrand !== false && product.brand.trim()) {
    data.brand = { "@type": "Brand", name: product.brand };
  }
  if (images.length) data.image = images;
  const properties = [...(options?.properties ?? [])];
  if (product.saleUnit === "sheet") {
    for (const row of [
      { name: "Afmeting", value: "3050 × 1300 mm" },
      { name: "Dikte", value: "6 mm" },
      { name: "Oppervlak per plaat", value: "3,965 m²" },
      { name: "Zaagwerk", value: "Hele plaat" },
    ]) {
      if (!properties.some((item) => item.name === row.name)) properties.push(row);
    }
  }
  const material = properties.find((item) => item.name === "Materiaal");
  if (material) data.material = material.value;
  if (properties.length) {
    data.additionalProperty = properties.map((item) => ({
      "@type": "PropertyValue",
      name: item.name,
      value: item.value,
    }));
  }
  const offerPrice = shopifyOfferPrice(product, variant.price);
  if (offerPrice != null) data.offers = offerJsonLd(offerPrice, url, variant.inStock);
  if (priced.length > 1) {
    data.hasVariant = priced.map((item) => {
      const variantSku = catalogSku(product, item);
      const row: Record<string, unknown> = {
        "@type": "Product",
        name: `${name}, ${item.colorName}`,
        image: item.image?.url || images[0],
        offers: offerJsonLd(item.price, url, item.inStock),
      };
      if (variantSku) row.sku = variantSku;
      return row;
    });
  }
  return data;
}

/** Structurele check op de verplichte Product-velden. Geen netwerk. */
export function productSchemaErrors(data: Record<string, unknown>, canonicalPath: string) {
  const errors: string[] = [];
  const type = data["@type"];
  if (type !== "Product" && type !== "ProductGroup") errors.push("@type");
  if (typeof data.name !== "string" || !data.name || data.name.includes("|")) errors.push("name");
  const brand = data.brand as { name?: string } | undefined;
  if ("brand" in data && !brand?.name) errors.push("brand");
  if ("sku" in data && (typeof data.sku !== "string" || !data.sku)) errors.push("sku");
  if (typeof data.description !== "string" || !data.description) errors.push("description");
  if ("aggregateRating" in data || "review" in data) errors.push("rating");
  const canonical = absoluteUrl(canonicalPath);
  if (data.url !== canonical || canonical.includes("?")) errors.push("url");
  const offers = data.offers as
    | {
        "@type"?: string;
        url?: string;
        price?: string;
        priceCurrency?: string;
        itemCondition?: string;
        availability?: string;
      }
    | undefined;
  if (offers) {
    if (offers["@type"] !== "Offer") errors.push("offers.type");
    if (offers.url !== canonical || offers.url?.includes("?")) errors.push("offers.url");
    if (!offers.price || Number(offers.price) <= 0) errors.push("offers.price");
    if (offers.priceCurrency !== "EUR") errors.push("offers.currency");
    if (offers.itemCondition !== "https://schema.org/NewCondition") errors.push("offers.condition");
    if (offers.availability !== "https://schema.org/InStock" && offers.availability !== "https://schema.org/OutOfStock") {
      errors.push("offers.availability");
    }
  }
  if (type === "ProductGroup") {
    const variants = data.hasVariant;
    if (!Array.isArray(variants) || variants.length < 2) errors.push("hasVariant");
    for (const item of Array.isArray(variants) ? variants : []) {
      const row = item as { sku?: string; offers?: { url?: string; availability?: string } };
      if ("sku" in row && !row.sku) errors.push("variant.sku");
      if (
        row.offers &&
        row.offers.availability !== "https://schema.org/InStock" &&
        row.offers.availability !== "https://schema.org/OutOfStock"
      ) {
        errors.push("variant.offers.availability");
      }
      if (row.offers?.url !== canonical) errors.push("variant.offers.url");
    }
  }
  return errors;
}
