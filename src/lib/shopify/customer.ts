import { findListedProduct } from "@/lib/catalog/dedupe";
import type { Product } from "@/lib/catalog/types";

import { storefrontFetch } from "./client";

export type ReorderLine = {
  productSlug: string;
  variantSku: string;
  qty: number;
  name?: string;
  brand?: string;
  colorName?: string;
  price?: number;
  shopifyVariantId?: string;
  image?: string;
  length?: string;
  skuLabel?: string;
};

const TOKEN_CREATE = /* GraphQL */ `
  mutation CustomerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
    customerAccessTokenCreate(input: $input) {
      customerAccessToken {
        accessToken
        expiresAt
      }
      customerUserErrors {
        code
        message
      }
    }
  }
`;

const ORDERS_QUERY = /* GraphQL */ `
  query CustomerOrders($customerAccessToken: String!) {
    customer(customerAccessToken: $customerAccessToken) {
      orders(first: 20, sortKey: PROCESSED_AT, reverse: true) {
        nodes {
          id
          name
          processedAt
          lineItems(first: 50) {
            nodes {
              title
              quantity
              variant {
                id
                sku
                price {
                  amount
                }
                product {
                  handle
                }
              }
            }
          }
        }
      }
    }
  }
`;

export type CustomerOrderItem = {
  title: string;
  quantity: number;
  sku: string | null;
  variantId: string | null;
  productHandle: string | null;
  price: number | null;
};

export type CustomerOrder = {
  id: string;
  name: string;
  processedAt: string | null;
  lineItems: CustomerOrderItem[];
};

export type AccountOrder = CustomerOrder & {
  lines: ReorderLine[];
};

type TokenData = {
  customerAccessTokenCreate: {
    customerAccessToken: { accessToken: string; expiresAt: string } | null;
    customerUserErrors: { code?: string | null; message: string }[];
  };
};

type OrdersData = {
  customer: {
    orders: {
      nodes: {
        id: string;
        name: string;
        processedAt: string | null;
        lineItems: {
          nodes: {
            title: string;
            quantity: number;
            variant: {
              id: string;
              sku: string | null;
              price: { amount: string } | null;
              product: { handle: string } | null;
            } | null;
          }[];
        };
      }[];
    };
  } | null;
};

function money(amount: string | null | undefined) {
  if (!amount) return null;
  const value = Number(amount);
  return Number.isFinite(value) ? value : null;
}

export function parseCustomerOrders(data: OrdersData): CustomerOrder[] {
  const nodes = data.customer?.orders.nodes ?? [];
  return nodes.map((order) => ({
    id: order.id,
    name: order.name,
    processedAt: order.processedAt,
    lineItems: order.lineItems.nodes.map((item) => ({
      title: item.title,
      quantity: item.quantity,
      sku: item.variant?.sku ?? null,
      variantId: item.variant?.id ?? null,
      productHandle: item.variant?.product?.handle ?? null,
      price: money(item.variant?.price?.amount),
    })),
  }));
}

export function cartLinesFromCustomerOrder(order: CustomerOrder, products: Product[]): ReorderLine[] {
  const lines: ReorderLine[] = [];
  for (const item of order.lineItems) {
    const qty = Math.min(999, Math.round(item.quantity));
    if (qty < 1) continue;
    const product = item.productHandle ? findListedProduct(products, item.productHandle) : undefined;
    const variant =
      product?.variants.find((entry) => item.variantId && entry.shopifyVariantId === item.variantId) ??
      product?.variants.find((entry) => item.sku && entry.sku === item.sku);
    const variantSku = variant?.sku || item.sku || item.variantId || "";
    const productSlug = product?.slug || item.productHandle || "";
    const price = variant?.price ?? item.price ?? undefined;
    if (!variantSku || !productSlug || typeof price !== "number") continue;
    lines.push({
      productSlug,
      variantSku,
      qty,
      name: product?.name ?? item.title,
      brand: product?.brand,
      colorName: variant?.colorName,
      price,
      shopifyVariantId: variant?.shopifyVariantId ?? item.variantId ?? undefined,
      image: variant?.image?.url ?? product?.images[0]?.url,
      length: variant?.length,
      skuLabel: variant?.sku,
    });
  }
  return lines;
}

export function withCartLines(orders: CustomerOrder[], products: Product[]): AccountOrder[] {
  return orders.map((order) => ({ ...order, lines: cartLinesFromCustomerOrder(order, products) }));
}

export async function createCustomerAccessToken(email: string, password: string) {
  const cleanEmail = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || password.length < 5) {
    return { ok: false as const, error: "Vul het e-mailadres en wachtwoord van uw Shopify-account in." };
  }
  let data: TokenData;
  try {
    data = await storefrontFetch<TokenData>(TOKEN_CREATE, {
      input: { email: cleanEmail, password },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("niet geconfigureerd")) {
      return { ok: false as const, error: "Shopify is nog niet gekoppeld. Bestellingen kunnen nu niet worden opgehaald." };
    }
    return { ok: false as const, error: "De bestellingen zijn niet opgehaald. Er is niets gewijzigd." };
  }
  const userError = data.customerAccessTokenCreate.customerUserErrors.map((item) => item.message).find(Boolean);
  const token = data.customerAccessTokenCreate.customerAccessToken;
  if (!token) {
    return {
      ok: false as const,
      error: userError || "Dit e-mailadres en wachtwoord horen niet bij een Shopify-account.",
    };
  }
  return { ok: true as const, accessToken: token.accessToken, expiresAt: token.expiresAt };
}

export async function fetchCustomerOrders(accessToken: string) {
  try {
    const data = await storefrontFetch<OrdersData>(ORDERS_QUERY, { customerAccessToken: accessToken });
    if (!data.customer) {
      return { ok: false as const, error: "De Shopify-sessie is verlopen. Haal de bestellingen opnieuw op." };
    }
    return { ok: true as const, orders: parseCustomerOrders(data) };
  } catch {
    return { ok: false as const, error: "De bestellingen zijn niet opgehaald. Er is niets gewijzigd." };
  }
}
