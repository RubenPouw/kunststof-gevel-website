import { euroPlain, FREE_SHIPPING_FROM } from "@/lib/format";

export type UspItem = { k: string; v: string; href?: string };

/** Header-USP per deel van de site. Kozijnen: geen montage, geen kleurgarantie, geen voorraad. Alles is op maat. */
export const uspBySection = {
  site: [
    { k: "Gratis verzending", v: `vanaf ${euroPlain(FREE_SHIPPING_FROM)} binnen Nederland` },
    { k: "Afhalen", v: "uit voorraad mogelijk" },
    { k: "10 jaar", v: "garantie op kleur" },
    { k: "Showroom", v: "op afspraak in Hedel", href: "/showroom" },
  ],
  kozijnen: [
    { k: "Aluplast", v: "kozijnen op maat" },
    { k: "Werktekening", v: "met maten" },
    { k: "Meerdere kozijnen", v: "in één offertemand" },
    { k: "Duidelijke", v: "meetinstructie" },
  ],
  belgie: [
    { k: "Levering in België", v: "op aanvraag" },
    { k: "Afhalen", v: "uit voorraad mogelijk" },
    { k: "10 jaar", v: "garantie op kleur" },
    { k: "Showroom", v: "op afspraak in Hedel", href: "/showroom" },
  ],
} as const satisfies Record<string, readonly UspItem[]>;

export const siteUsp = uspBySection.site;

const KOZIJN_ROOTS = ["/kunststof-kozijnen", "/kozijnen", "/ramen", "/schuifpuien", "/deuren", "/kennisbank"];

export function isKozijnSection(pathname: string) {
  const path = (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  return KOZIJN_ROOTS.some((root) => path === root || path.startsWith(`${root}/`));
}

export function uspForPath(pathname: string): readonly UspItem[] {
  const path = (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  if (path === "/kunststof-gevelbekleding-belgie") return uspBySection.belgie;
  return isKozijnSection(pathname) ? uspBySection.kozijnen : uspBySection.site;
}

const SHIPPING_PLACE = / binnen Nederland$/i;

export function isShippingUsp(item: UspItem) {
  return /gratis verzending/i.test(item.k) || SHIPPING_PLACE.test(item.v);
}

/**
 * Onder md past de volle plaatszin niet op één regel (360-390px).
 * Alleen 'binnen Nederland' gaat eraf. Een afwijkende btw-tekst blijft staan.
 */
export function uspMobileValue(item: UspItem) {
  if (!isShippingUsp(item)) return item.v;
  return item.v.replace(SHIPPING_PLACE, "");
}

/** Onder md (768px): alleen de verzend-USP. Zonder die regel: Afhalen eruit, maximaal twee. */
export function uspForMobile(items: readonly UspItem[]): readonly UspItem[] {
  const shipping = items.filter(isShippingUsp);
  if (shipping.length > 0) return shipping.slice(0, 1);
  return items.filter((item) => !/afhalen uit voorraad/i.test(`${item.k} ${item.v}`)).slice(0, 2);
}
