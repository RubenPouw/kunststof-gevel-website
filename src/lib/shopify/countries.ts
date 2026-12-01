import { getShopifyConfig } from "@/lib/shopify/config";

export type DeliveryCountry = "NL" | "BE";

/**
 * Reads Storefront localization.availableCountries.
 * Does not create markets, shipping zones or payment settings.
 * Belgium is offered only when Shopify already lists it.
 */
export async function deliveryCountryCodes(): Promise<DeliveryCountry[]> {
  const config = getShopifyConfig();
  if (!config) return ["NL"];

  try {
    const response = await fetch(`https://${config.domain}/api/${config.apiVersion}/graphql.json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": config.storefrontAccessToken,
      },
      body: JSON.stringify({
        query: "query DeliveryCountries { localization { availableCountries { isoCode } } }",
      }),
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 3600 },
    });
    if (!response.ok) return ["NL"];
    const json = (await response.json()) as {
      data?: { localization?: { availableCountries?: { isoCode?: string }[] } };
    };
    const codes = new Set<DeliveryCountry>(["NL"]);
    for (const country of json.data?.localization?.availableCountries ?? []) {
      if (country.isoCode === "BE") codes.add("BE");
    }
    return [...codes];
  } catch {
    return ["NL"];
  }
}
