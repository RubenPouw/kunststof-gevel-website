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

/** Onder md (768px): 'Afhalen uit voorraad' eruit, daarna maximaal twee regels. Volgorde blijft. */
export function uspForMobile(items: readonly UspItem[]): readonly UspItem[] {
  return items.filter((item) => !/afhalen uit voorraad/i.test(`${item.k} ${item.v}`)).slice(0, 2);
}
