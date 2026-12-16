import { getCatalog } from "@/lib/catalog";
import { findListedProduct } from "@/lib/catalog/dedupe";
import { hasPurchasePrice } from "@/lib/catalog/text-rules";
import type { ProductVariant } from "@/lib/catalog/types";
import { site } from "@/lib/site";

import { activeMontageLine, montageAttribute } from "@/lib/montage-choice";
import { adsCheckoutAttributes } from "@/lib/tracking/checkout-attrs";
import type { AdsState } from "@/lib/tracking/identity";

import {
  clampKozijnQty,
  createMixedDraftOrder,
  kozijnCheckoutEnabled,
  priceKozijnOrder,
  type PricedKozijn,
} from "@/lib/kozijnen/checkout";

import { storefrontFetch } from "./client";
import { getShopifyConfig } from "./config";

export type CheckoutLineInput = {
  productSlug: string;
  variantSku: string;
  quantity: number;
  shopifyVariantId?: string;
  kind?: "product" | "kozijn";
  /** Samenstelling. De server rekent het bedrag. Een meegestuurde prijs wordt genegeerd. */
  kozijnLayout?: string;
  kozijnQuery?: string;
};

export type CheckoutCustomer = {
  name: string;
  email: string;
  phone: string;
  address: string;
  postcode: string;
  city: string;
  company?: string;
  kvk?: string;
  btw?: string;
  reference?: string;
  deliveryDate?: string;
  pickup?: boolean;
  /** Only BE when Shopify localization already lists Belgium. */
  country?: "NL" | "BE";
  payment?: "checkout" | "rekening" | "klarna" | "riverty";
  newsletterOptOut?: boolean;
};

export function storefrontCountryCode(country: "NL" | "BE" | undefined): "NL" | "BE" {
  return country === "BE" ? "BE" : "NL";
}

export function shopifyCountryName(country: "NL" | "BE" | undefined) {
  return country === "BE" ? "Belgium" : "Netherlands";
}

export type CheckoutResult =
  | { ok: true; checkoutUrl: string }
  | { ok: false; error: string };

const CART_CREATE = /* GraphQL */ `
  mutation CartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
      }
      userErrors {
        field
        message
      }
    }
  }
`;

type CartCreateData = {
  cartCreate: {
    cart: { id: string; checkoutUrl: string } | null;
    userErrors: { field: string[] | null; message: string }[];
  };
};

function failure(message: string): CheckoutResult {
  return { ok: false, error: message };
}

function splitName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return { firstName: parts[0] ?? "Klant", lastName: parts.slice(1).join(" ") || "-" };
}

export function toE164(phone: string) {
  const compact = phone.replace(/[^\d+]/g, "");
  if (compact.startsWith("+") && compact.length >= 10) return compact;
  if (compact.startsWith("00") && compact.length >= 11) return `+${compact.slice(2)}`;
  if (compact.startsWith("0") && compact.length >= 10) return `+31${compact.slice(1)}`;
  return undefined;
}

export function isShopifyCheckoutUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    return /(^|\.)myshopify\.com$|(^|\.)shopify\.com$|(^|\.)shopifycheckout\.com$/.test(url.hostname);
  } catch {
    return false;
  }
}

function findVariant(
  lines: CheckoutLineInput[],
  products: { slug: string; name?: string; aliasSlugs?: string[]; variants: ProductVariant[] }[],
) {
  return lines.map((line) => {
    const product = findListedProduct(products, line.productSlug);
    const variant =
      product?.variants.find((item) => item.shopifyVariantId && item.shopifyVariantId === line.shopifyVariantId) ??
      product?.variants.find((item) => item.sku === line.variantSku);
    return { line, product, variant };
  });
}

async function createStorefrontCart(input: {
  lines: { merchandiseId: string; quantity: number }[];
  customer: CheckoutCustomer;
  note: string;
  montageLine: string;
  ads?: AdsState | null;
}) {
  const phone = toE164(input.customer.phone);
  const data = await storefrontFetch<CartCreateData>(CART_CREATE, {
    input: {
      lines: input.lines.map((line) => ({
        merchandiseId: line.merchandiseId,
        quantity: line.quantity,
      })),
      note: input.note,
      buyerIdentity: {
        email: input.customer.email.trim(),
        countryCode: storefrontCountryCode(input.customer.country),
        ...(phone ? { phone } : {}),
      },
      attributes: [
        { key: "Naam", value: input.customer.name.trim() },
        { key: "Telefoon", value: input.customer.phone.trim() },
        { key: "Adres", value: input.customer.address.trim() },
        { key: "Postcode", value: input.customer.postcode.trim() },
        { key: "Plaats", value: input.customer.city.trim() },
        ...(input.customer.company?.trim()
          ? [{ key: "Bedrijf", value: input.customer.company.trim() }]
          : []),
        { key: "Bron", value: "kunststof-gevel.nl" },
        ...montageAttribute(input.montageLine),
        ...adsCheckoutAttributes(input.ads),
      ],
    },
  });

  const errors = data.cartCreate.userErrors.map((error) => error.message).filter(Boolean);
  const checkoutUrl = data.cartCreate.cart?.checkoutUrl ?? "";
  if (!checkoutUrl || !isShopifyCheckoutUrl(checkoutUrl)) {
    return failure(errors[0] || "Er is geen betaallink teruggekomen. Er is niets besteld.");
  }
  return { ok: true as const, checkoutUrl };
}

function variantNumericId(gid: string) {
  const id = gid.split("/").pop() ?? "";
  return /^\d+$/.test(id) ? id : "";
}

async function createAdminDraft(input: {
  lines: { merchandiseId: string; quantity: number; name: string }[];
  customer: CheckoutCustomer;
  note: string;
  montageLine: string;
  ads?: AdsState | null;
}) {
  const config = getShopifyConfig();
  const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN?.trim();
  if (!config || !token) return failure("Geen Admin-token.");

  const { firstName, lastName } = splitName(input.customer.name);
  const phone = toE164(input.customer.phone);
  const response = await fetch(`https://${config.domain}/admin/api/${config.apiVersion}/draft_orders.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": token,
    },
    body: JSON.stringify({
      draft_order: {
        line_items: input.lines.map((line) => ({
          variant_id: Number(variantNumericId(line.merchandiseId)),
          quantity: line.quantity,
        })),
        email: input.customer.email.trim(),
        phone,
        note: input.note,
        note_attributes: [
          ...montageAttribute(input.montageLine).map((item) => ({ name: item.key, value: item.value })),
          ...adsCheckoutAttributes(input.ads).map((item) => ({ name: item.key, value: item.value })),
        ],
        tags: "kunststof-gevel.nl",
        shipping_address: {
          first_name: firstName,
          last_name: lastName,
          address1: input.customer.address.trim(),
          city: input.customer.city.trim(),
          zip: input.customer.postcode.trim(),
          country: shopifyCountryName(input.customer.country),
          phone,
          company: input.customer.company?.trim() || undefined,
        },
      },
    }),
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) return failure(`De betaallink is niet aangemaakt (${response.status}). Er is niets besteld.`);
  const json = (await response.json()) as {
    draft_order?: { name?: string; invoice_url?: string; id?: number };
  };
  const invoice = json.draft_order?.invoice_url ?? "";
  if (!invoice || !isShopifyCheckoutUrl(invoice)) {
    return failure("Er is geen betaallink aangemaakt. Er is niets besteld.");
  }
  return { ok: true as const, checkoutUrl: invoice };
}

async function createKozijnCartCheckout(
  input: {
    lines: CheckoutLineInput[];
    customer: CheckoutCustomer;
    montage: boolean;
    montageKeuze?: string | null;
    ads?: AdsState | null;
  },
  kozijnLines: CheckoutLineInput[],
  montageLine: string,
): Promise<CheckoutResult> {
  const priced = kozijnLines.map((line) => {
    const order = priceKozijnOrder(line.kozijnLayout ?? "", line.kozijnQuery ?? "");
    if (!order) return null;
    return { ...order, quantity: clampKozijnQty(line.quantity) };
  });
  if (priced.some((line) => !line)) {
    return failure("Dit kozijn heeft geen online prijs. Vraag een offerte aan, of haal het uit de winkelwagen.");
  }
  const kozijnen = priced.filter((line): line is PricedKozijn & { quantity: number } => line != null);

  const domain = process.env.SHOPIFY_STORE_DOMAIN?.trim();
  const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN?.trim();
  if (!domain || !token) {
    return failure(`Betalen lukt nu niet. Bel ${site.phone} of mail ${site.email}. Er is niets besteld.`);
  }

  const productLines = input.lines.filter((line) => line.kind !== "kozijn");
  const catalog: { variantId: number; quantity: number }[] = [];
  if (productLines.length) {
    const catalogData = await getCatalog();
    const resolved = findVariant(productLines, catalogData.products);
    const missing = resolved.filter((item) => !item.variant?.shopifyVariantId);
    if (missing.length) {
      return failure(
        `Deze artikelen kunnen niet naar de betaalpagina. Bel ${site.phone}, dan zetten we de bestelling klaar.`,
      );
    }
    const unpaid = resolved.filter((item) => !item.variant || !hasPurchasePrice(item.variant.price));
    if (unpaid.length) {
      return failure("Een artikel zonder prijs kan niet besteld worden. Vraag een offerte voor de prijs op aanvraag.");
    }
    for (const item of resolved) {
      const variantId = Number(variantNumericId(item.variant!.shopifyVariantId!));
      if (!variantId) {
        return failure(
          `Deze artikelen kunnen niet naar de betaalpagina. Bel ${site.phone}, dan zetten we de bestelling klaar.`,
        );
      }
      catalog.push({
        variantId,
        quantity: Math.min(999, Math.max(1, Math.round(item.line.quantity))),
      });
    }
  }

  const paymentLabel = {
    checkout: "Direct betalen in de checkout",
    rekening: "Op rekening voor zakelijke klanten",
    klarna: "Klarna, via Shopify Payments",
    riverty: "Riverty",
  }[input.customer.payment ?? "checkout"];
  const { firstName, lastName } = splitName(input.customer.name);
  const phone = toE164(input.customer.phone);
  const note = [
    "Bestelling via kunststof-gevel.nl",
    "Kozijn op maat. Het bedrag hoort bij de samenstelling en is opnieuw berekend bij het afrekenen.",
    ...kozijnen.map((line) => line.summary),
    montageLine,
    `Betaling: ${paymentLabel}`,
    input.customer.pickup ? "Afhalen in de showroom in Hedel, op afspraak" : "Bezorgen",
    input.customer.reference ? `Referentie: ${input.customer.reference}` : "",
    input.customer.deliveryDate ? `Gewenste leverdatum: ${input.customer.deliveryDate}` : "",
    input.customer.company ? `Bedrijf: ${input.customer.company}` : "",
    input.customer.kvk ? `KvK: ${input.customer.kvk}` : "",
    input.customer.btw ? `Btw: ${input.customer.btw}` : "",
    input.customer.newsletterOptOut
      ? "Nieuwsbrief: klant wil geen nieuwsbrief"
      : "Nieuwsbrief: soft opt-in, afmelden kan in elke mail",
    `${input.customer.name}, ${input.customer.phone}, ${input.customer.address}, ${input.customer.postcode} ${input.customer.city}`,
  ]
    .filter(Boolean)
    .join("\n");

  const draft = await createMixedDraftOrder({
    catalog,
    kozijnen,
    email: input.customer.email,
    phone,
    note,
    noteAttributes: [
      ...montageAttribute(montageLine).map((item) => ({ name: item.key, value: item.value })),
      ...adsCheckoutAttributes(input.ads).map((item) => ({ name: item.key, value: item.value })),
    ],
    shippingAddress: {
      first_name: firstName,
      last_name: lastName,
      address1: input.customer.address.trim(),
      city: input.customer.city.trim(),
      zip: input.customer.postcode.trim(),
      country: shopifyCountryName(input.customer.country),
      phone,
      company: input.customer.company?.trim() || undefined,
    },
  });
  if (!draft.ok) {
    if (draft.reason === "btw") {
      return failure(`De btw-instelling van de winkel is niet gelezen. Er is niets besteld. Bel ${site.phone}.`);
    }
    return failure(
      `De betaling is niet gestart en er is geen bestelling geplaatst. Bel ${site.phone}.`,
    );
  }
  if (!isShopifyCheckoutUrl(draft.checkoutUrl)) {
    return failure("Er is geen betaallink teruggekomen. Er is niets besteld.");
  }
  return { ok: true, checkoutUrl: draft.checkoutUrl };
}

export async function createShopifyCheckout(input: {
  lines: CheckoutLineInput[];
  customer: CheckoutCustomer;
  montage: boolean;
  montageKeuze?: string | null;
  ads?: AdsState | null;
}): Promise<CheckoutResult> {
  if (!input.lines.length) {
    return failure("De winkelwagen is leeg.");
  }
  const kozijnLines = input.lines.filter((line) => line.kind === "kozijn");
  const montageLine = activeMontageLine(input.montageKeuze, input.montage);
  if (kozijnLines.length) {
    if (!kozijnCheckoutEnabled()) {
      return failure(
        `Kozijnen op maat lopen via de offerte, niet via deze betaling. Bel ${site.phone} of haal het kozijn uit de winkelwagen.`,
      );
    }
    return createKozijnCartCheckout(input, kozijnLines, montageLine);
  }

  if (!getShopifyConfig()) {
    return failure(`Betalen lukt nu niet. Bel ${site.phone} of mail ${site.email}. Er is niets besteld.`);
  }

  const catalog = await getCatalog();
  const resolved = findVariant(input.lines, catalog.products);
  const missing = resolved.filter((item) => !item.variant?.shopifyVariantId);
  if (missing.length) {
    return failure(
      `Deze artikelen kunnen niet naar de betaalpagina. Bel ${site.phone}, dan zetten we de bestelling klaar.`,
    );
  }
  const unpaid = resolved.filter((item) => !item.variant || !hasPurchasePrice(item.variant.price));
  if (unpaid.length) {
    return failure("Een artikel zonder prijs kan niet besteld worden. Vraag een offerte voor de prijs op aanvraag.");
  }

  const lines = resolved.map((item) => ({
    merchandiseId: item.variant!.shopifyVariantId!,
    quantity: Math.min(999, Math.max(1, Math.round(item.line.quantity))),
    name: item.product?.name ?? item.line.variantSku,
  }));
  const paymentLabel = {
    checkout: "Direct betalen in de checkout",
    rekening: "Op rekening voor zakelijke klanten",
    klarna: "Klarna, via Shopify Payments",
    riverty: "Riverty",
  }[input.customer.payment ?? "checkout"];
  const note = [
    "Bestelling via kunststof-gevel.nl",
    montageLine,
    `Betaling: ${paymentLabel}`,
    input.customer.pickup ? "Afhalen in de showroom in Hedel, op afspraak" : "Bezorgen",
    input.customer.reference ? `Referentie: ${input.customer.reference}` : "",
    input.customer.deliveryDate ? `Gewenste leverdatum: ${input.customer.deliveryDate}` : "",
    input.customer.company ? `Bedrijf: ${input.customer.company}` : "",
    input.customer.kvk ? `KvK: ${input.customer.kvk}` : "",
    input.customer.btw ? `Btw: ${input.customer.btw}` : "",
    input.customer.newsletterOptOut
      ? "Nieuwsbrief: klant wil geen nieuwsbrief"
      : "Nieuwsbrief: soft opt-in, afmelden kan in elke mail",
    `${input.customer.name}, ${input.customer.phone}, ${input.customer.address}, ${input.customer.postcode} ${input.customer.city}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const cart = await createStorefrontCart({
      lines,
      customer: input.customer,
      note,
      montageLine,
      ads: input.ads,
    });
    if (cart.ok) return cart;
    console.error("[checkout] Storefront", cart.error);
  } catch (error) {
    console.error("[checkout] Storefront", error instanceof Error ? error.message : error);
  }

  if (process.env.SHOPIFY_ADMIN_ACCESS_TOKEN?.trim()) {
    try {
      const draft = await createAdminDraft({
        lines,
        customer: input.customer,
        note,
        montageLine,
        ads: input.ads,
      });
      if (draft.ok) return draft;
      console.error("[checkout] Admin draft", draft.error);
    } catch (error) {
      console.error("[checkout] Admin draft", error instanceof Error ? error.message : error);
    }
  }

  return failure(
    `De betaling is niet gestart en er is geen bestelling geplaatst. Bel ${site.phone}.`,
  );
}
