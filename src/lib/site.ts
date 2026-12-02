import type { Metadata } from "next";

import { categoryPath, pageSeo } from "@/data/seo/category-pages";
import { FREE_SHIPPING_FROM } from "@/lib/format";

export const site = {
  name: "kunststof-gevel.nl",
  shortName: "kunststof-gevel.nl",
  tagline: "Nooit meer schilderen.",
  slogan: "Nooit meer schilderen. Vervang hout door kunststof.",
  house: "kunststof-gevel.nl",
  description:
    "Webshop van Pouw Online Group B.V. voor kunststof gevelbekleding, dakranden en kozijnen. Showroom op afspraak in Hedel.",
  phone: "030 227 1397",
  phoneHref: "tel:+31302271397",
  phoneE164: "+31302271397",
  mobile: "06 13639368",
  mobileDisplay: "+31 6 13 63 93 68",
  mobileHref: "tel:+31613639368",
  email: "info@kunststof-gevel.nl",
  emailHref: "mailto:info@kunststof-gevel.nl",
  whatsapp: "https://wa.me/31613639368",
  hours: "ma t/m vr 08:00-17:00",
  address: "Binnenkamp 7a, 5321 KA Hedel",
  street: "Binnenkamp 7a",
  postalCode: "5321 KA",
  city: "Hedel",
  addressNote: "Showroom, alleen op afspraak",
  company: "Pouw Online Group B.V.",
  region: "Heel Nederland",
  kvk: "66527376",
  btw: "NL856594842B01",
  iban: "NL20INGB0007321511",
  freeShippingFrom: FREE_SHIPPING_FROM,
  instagram: "https://www.instagram.com/kunststofgevel",
  instagramHandle: "@kunststofgevel",
  origin: "https://www.kunststof-gevel.nl",
} as const;

/** Document title for the homepage. Absolute, so the root title template does not append the site name again. */
export const homeTitle = "Kunststof gevelbekleding kopen | Kunststof-gevel.nl";

export function homePageMetadata(): Metadata {
  return {
    alternates: { canonical: "/" },
    title: { absolute: homeTitle },
    openGraph: {
      type: "website",
      locale: "nl_NL",
      siteName: site.name,
      title: { absolute: homeTitle },
      description: site.description,
      url: "/",
    },
  };
}

export const hero = {
  kicker: "Kunststof gevelbekleding · Keralit · VinyPlus · Eurotexx",
  heading: "Kunststof gevelbekleding, dakranden en vensterbanken",
  title: "Nooit meer schilderen.",
  subtitle: "Vervang hout door kunststof.",
  body: "Kunststof gevelbekleding, dakranden en kozijnafwerking. Showroom op afspraak in Hedel. Zelf monteren of montage via een offerte.",
  cta: "Bekijk voorraad",
  samples: "Kies gratis kleurstalen",
  micro: "Altijd binnen 24 uur bericht",
} as const;

export const heroStats = [
  { value: "30 jr", label: "levensduur" },
  { value: "10 jr", label: "kleurvast" },
  { value: "24 u", label: "bericht" },
] as const;

/** Category routes under the Producten menu, not as loose top links. */
export const productNav = [
  { href: "/gevelbekleding", label: "Gevelbekleding" },
  { href: "/plafondpanelen", label: "Plafondpanelen" },
  { href: categoryPath("dakranden"), label: "Dakranden" },
  { href: categoryPath("hpl-platen"), label: "HPL platen" },
  { href: "/montage", label: "Bevestiging" },
] as const;

/** Kozijnen is its own top item, next to Producten. The three types match the hub choices. */
export const kozijnNav = [
  { href: "/kunststof-kozijnen", label: "Kozijnen (overzicht)" },
  { href: "/kunststof-kozijnen/ramen", label: "Ramen" },
  { href: "/kunststof-kozijnen/schuifpuien", label: "Schuifpuien" },
  { href: "/kunststof-kozijnen/deuren", label: "Deuren" },
  { href: categoryPath("kozijnafwerking"), label: "Kozijnafwerking" },
  { href: pageSeo.kozijnAfwerkprofielen.path, label: "Afwerkprofielen" },
  { href: categoryPath("vensterbanken"), label: "Vensterbanken" },
  { href: "/gevel-en-kozijnen-renoveren", label: "Gevel en kozijnen" },
] as const;

export const shopNav = [
  { href: "/merken", label: "Merken" },
  { href: "/zakelijk", label: "Zakelijk" },
] as const;

export const footerColumns = [
  {
    title: "Assortiment",
    links: [
      { href: "/gevelbekleding", label: "Gevelbekleding" },
      { href: "/hpl-plaat", label: "HPL platen" },
      { href: categoryPath("dakranden"), label: "Dakranden" },
      { href: "/plafondpanelen", label: "Plafondpanelen" },
      { href: "/kunststof-kozijnen", label: "Kunststof kozijnen" },
      { href: "/montage", label: "Bevestiging" },
      { href: "/hulpstukken", label: "Hulpstukken" },
      { href: "/merken", label: "Merken" },
    ],
  },
  {
    title: "Service",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/showroom", label: "Showroom Hedel" },
      { href: "/toepassingen", label: "Toepassingen" },
      { href: "/offerte", label: "Offerte" },
      { href: "/gevel-en-kozijnen-renoveren", label: "Gevel en kozijnen" },
      { href: "/staalaanvraag", label: "Kleurstalen" },
      { href: "/staalaanvraag", label: "Staalaanvraag" },
      { href: "/blog", label: "Kennis" },
      { href: "/kunststof-kozijnen/kennisbank", label: "Kozijnen kennisbank" },
      { href: "/account", label: "Account" },
    ],
  },
  {
    title: "Bedrijf",
    links: [
      { href: "/over-ons", label: "Over ons" },
      { href: "/projecten", label: "Montage projecten" },
      { href: "/reviews", label: "Reviews" },
      { href: "/zakelijk", label: "Zakelijk" },
      { href: "/montage", label: "Montage" },
    ],
  },
] as const;

export const legalNav = [
  { href: "/privacy", label: "Privacy" },
  { href: "/algemene-voorwaarden", label: "Algemene voorwaarden" },
  { href: "/herroepingsrecht", label: "Herroepingsrecht" },
  { href: "/verzenden-retour", label: "Verzenden en retour" },
  { href: "/klachtenprocedure", label: "Klachten" },
] as const;

export const footerNav: { href: string; label: string }[] = footerColumns.flatMap((column) => [
  ...column.links,
]);

export function isShopNavActive(pathname: string, href: string) {
  if (pathname === href || pathname.startsWith(`${href}/`)) return true;
  if (href === "/hpl-plaat" && (pathname === "/hpl-platen" || pathname.startsWith("/hpl-platen/"))) return true;
  return false;
}

/** Visible crumb when a Milin product is an afwerkprofiel under kozijnen. */
export function milinAfwerkCrumb(product: {
  brandSlug: string;
  category: string;
  productGroup?: string;
}): { name: string; path: string } | null {
  if (product.brandSlug !== "milin" || product.category !== "kozijnafwerking" || product.productGroup !== "afwerkprofiel") {
    return null;
  }
  return { name: "Afwerkprofielen", path: pageSeo.kozijnAfwerkprofielen.path };
}

/** Longest matching href, so a child link wins over its parent. */
export function activeNavHref(pathname: string, items: readonly { href: string }[]) {
  let best: string | null = null;
  for (const item of items) {
    if (!isShopNavActive(pathname, item.href)) continue;
    if (best === null || item.href.length > best.length) best = item.href;
  }
  return best;
}

export const nav = shopNav;

export { siteUsp as facts } from "./usp";

export const uspItems = [
  "Showroom op afspraak in Hedel",
  "Levertijd bevestigen we per bestelling",
  "10 jaar garantie op kleur",
  "Montage via offerte",
] as const;

export const businessPoints = [
  "Zakelijk kopen met voordeel",
  "Bestellen op rekening is mogelijk",
  "Gemakkelijk herbestellen",
] as const;

export const faqs = [
  {
    q: "Wat kost kunststof gevelbekleding per m²?",
    a: "Tussen €65 en €120 per m² excl. btw, afhankelijk van profiel, merk en kleur. Rechte gevels zonder veel snijwerk zitten aan de onderkant. Wij rekenen het voor je woning door. Vraag een offerte aan.",
  },
  {
    q: "Hoe lang gaat kunststof gevelbekleding mee?",
    a: "25 tot 35 jaar. De panelen zijn bestand tegen vocht, temperatuurwisselingen en verkleuring. Schilderen is niet nodig, af en toe reinigen wel.",
  },
  {
    q: "Keralit of VinyPlus?",
    a: "Keralit: stijver paneel, fijnere houtstructuur, hoogste kleurvastheid. VinyPlus: dezelfde garantie, scherpere prijs. Vraag van allebei een staal aan en leg ze naast elkaar.",
  },
  {
    q: "Overzet vensterbank of vaste bank?",
    a: "Bij een gave oude bank kies je een overzet vensterbank: over de bestaande bank, zonder breekwerk, voor binnen. Is de bank rot, hol of scheef, kies dan een vaste kunststof vensterbank.",
  },
] as const;

export const homeGuides = [
  {
    href: "/keralit-gevelbekleding",
    kicker: "Gevel",
    title: "Keralit gevelbekleding",
    description: "Keralit planken en panelen, profielen en kleuren. Prijs per plank zichtbaar.",
  },
  {
    href: "/kunststof-vensterbank",
    kicker: "Kozijn",
    title: "Overzet vensterbank",
    description: "Milinboard 380 mm over je oude bank, voor binnen, met eindkappen.",
  },
  {
    href: "/boeidelen/keralit",
    kicker: "Dakrand",
    title: "Keralit boeideel",
    description: "Boeidelen en dakranden 200 tot 350 mm, in kleur bij je gevel.",
  },
  {
    href: "/gevel-en-kozijnen-renoveren",
    kicker: "Kozijn",
    title: "kunststof kozijnen en gevelbekleding",
    description: "Gevel en kozijnen tegelijk renoveren. Montage door Cavemen, in één offerte.",
  },
] as const;

export const steps = [
  {
    n: "01",
    title: "Kies",
    text: "Kies merk, profiel en kleur. Of stuur foto’s, dan adviseren wij.",
  },
  {
    n: "02",
    title: "Bestel of offerte",
    text: "Zelf monteren: direct uit voorraad. Plaatsing: één vaste prijs na opname.",
  },
  {
    n: "03",
    title: "Levering",
    text: "Standaard binnen een week. Altijd binnen 24 uur bericht.",
  },
  {
    n: "04",
    title: "Montage",
    text: "Zelf met onze handleiding, of onze ploeg werkt droog en ventilatie-open.",
  },
] as const;
