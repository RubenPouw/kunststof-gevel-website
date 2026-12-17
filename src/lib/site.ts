import type { Metadata } from "next";

import { categoryPath } from "@/data/seo/category-pages";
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
  mobileDisplay: "+31 6 1363 9368",
  mobileHref: "tel:+31613639368",
  email: "info@pouwonlinegroup.com",
  emailHref: "mailto:info@pouwonlinegroup.com",
  whatsapp: "https://wa.me/31613639368",
  hours: "ma t/m vr 08:00-17:00",
  address: "Binnenkamp 7a, 5321 KA Hedel",
  street: "Binnenkamp 7a",
  postalCode: "5321 KA",
  city: "Hedel",
  addressNote: "Showroom, afhaalpunt en retouradres, alleen op afspraak",
  officeStreet: "Spinsterlaan 6A",
  officePostalCode: "3454 WZ",
  officeCity: "Utrecht",
  officeAddress: "Spinsterlaan 6A, 3454 WZ Utrecht",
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

type FooterSocialItem = {
  key: "instagram" | "linkedin";
  href: string;
  label: string;
};

/** Lege href toont het icoon niet. Een netwerk erbij: alleen de URL invullen. */
export const footerSocial: readonly FooterSocialItem[] = [
  {
    key: "instagram",
    href: "https://www.instagram.com/kunststofgevel/",
    label: "Instagram kunststof-gevel.nl",
  },
  {
    key: "linkedin",
    href: "https://www.linkedin.com/company/92311644/",
    label: "LinkedIn kunststof-gevel.nl",
  },
];

export type FooterSocialKey = FooterSocialItem["key"];

/** Document title for the homepage. Absolute, so the root title template does not append the site name again. */
export const homeTitle = "Kunststof gevelbekleding kopen | Kunststof-gevel.nl";

/** Zelfde canonical als live WordPress: mét trailing slash. */
export const homeCanonical = "https://www.kunststof-gevel.nl/";

export const homeDescription =
  "Kunststof gevelbekleding van Keralit, VinyPlus en Eurotexx. Gratis kleurstaal, 10 jaar garantie, levering in max. 3 werkdagen. Bekijk alle gevelpanelen.";

export const homeSeoText =
  "Kunststof gevelbekleding hoef je nooit meer te schilderen. Bij ons bestel je het complete systeem: panelen, profielen en afwerking van Keralit, VinyPlus, Eurotexx en meer. Op het kunststof zit 10 jaar garantie en producten op voorraad leveren we in max. 3 werkdagen. Liever laten plaatsen? Montage door ons, indicatie circa €200 per m², altijd na een offerte op maat. Vraag eerst een gratis kleurstaal aan als je de kleur wilt zien.";

export function homePageMetadata(): Metadata {
  return {
    // Next strips a root canonical to the origin without a slash. The tag is in the homepage itself.
    title: { absolute: homeTitle },
    description: homeDescription,
    openGraph: {
      type: "website",
      locale: "nl_NL",
      siteName: site.name,
      title: { absolute: homeTitle },
      description: homeDescription,
    },
  };
}

export const hero = {
  kicker: "Kunststof gevelbekleding · Keralit · VinyPlus · Eurotexx",
  heading: "Kunststof gevelbekleding, dakranden en vensterbanken",
  title: "Kunststof gevelbekleding die je nooit meer hoeft te schilderen.",
  subtitle: "Merken, kleuren en montage door ons op één plek.",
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
  { href: categoryPath("sandwichpanelen"), label: "Sandwichpanelen" },
  { href: categoryPath("composiet-vlonderplanken"), label: "Vlonderplanken" },
] as const;

/** Kozijnen is its own top item, next to Producten. Ramen, schuifpuien and deuren sit under the hub link. */
export const kozijnNav = [
  { href: "/kunststof-kozijnen", label: "Kunststof kozijnen", nested: false },
  { href: "/kunststof-kozijnen/ramen", label: "Ramen", nested: true },
  { href: "/kunststof-kozijnen/schuifpuien", label: "Schuifpuien", nested: true },
  { href: "/kunststof-kozijnen/deuren", label: "Deuren", nested: true },
  { href: categoryPath("kozijnafwerking"), label: "Kozijnafwerking", nested: false },
  { href: categoryPath("vensterbanken"), label: "Vensterbanken", nested: false },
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
      { href: categoryPath("sandwichpanelen"), label: "Sandwichpanelen" },
      { href: categoryPath("composiet-vlonderplanken"), label: "Vlonderplanken" },
      { href: categoryPath("dakranden"), label: "Dakranden" },
      { href: "/plafondpanelen", label: "Plafondpanelen" },
      { href: "/kunststof-kozijnen", label: "Kunststof kozijnen" },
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
    ],
  },
] as const;

export const legalNav = [
  { href: "/algemene-voorwaarden", label: "Algemene voorwaarden (consumenten)" },
  { href: "/algemene-voorwaarden-zakelijk", label: "Algemene voorwaarden zakelijk" },
  { href: "/herroepingsrecht", label: "Herroepingsrecht en retourneren" },
  { href: "/verzenden-retour", label: "Verzenden en levertijden" },
  { href: "/klachtenprocedure", label: "Klachtenprocedure" },
  { href: "/privacy", label: "Privacy" },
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
  const supplierLine = product.brandSlug === "milin" || product.brandSlug === "profiel";
  if (!supplierLine || product.category !== "kozijnafwerking" || product.productGroup !== "afwerkprofiel") {
    return null;
  }
  return { name: "Kozijnafwerking", path: categoryPath("kozijnafwerking") };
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
  "Op rekening voor zakelijke klanten",
  "Gemakkelijk herbestellen",
] as const;

export const faqs = [
  {
    q: "Wat kost kunststof gevelbekleding per m², en wat zit in die prijs?",
    a: "De prijs hangt af van het profiel, de kleur en het merk. Op de [productpagina's](/gevelbekleding) staat de prijs van de hele lengte, inclusief btw. De calculator op die pagina rekent uw gevelvlak om naar het aantal panelen. Startprofielen, hoeken, eindprofielen en schroeven bestelt u er los bij. Montage zit daar niet bij: daarvoor vraagt u een [montage-offerte](/projecten#offerte) aan.",
  },
  {
    q: "Hoe lang gaat kunststof gevelbekleding mee, en welke garantie hoort erbij?",
    a: "Goede kunststof gevelbekleding gaat doorgaans 25 tot 35 jaar mee. U hoeft de panelen niet te schilderen. Af en toe reinigen blijft wel nodig, zodat aanslag niet intrekt. Op Keralit en VinyPlus geldt volgens de fabrikant meestal 10 jaar fabrieksgarantie, mits u volgens de montagevoorschriften werkt.",
  },
  {
    q: "Wat is het verschil tussen Keralit en VinyPlus?",
    a: "Beide merken zijn onderhoudsarme kunststof gevelbekleding. Volgens de fabrikant geldt op beide meestal 10 jaar fabrieksgarantie, mits u volgens de montagevoorschriften werkt. Het verschil zit in uitstraling en montage. [Keralit](/keralit-gevelbekleding) heeft meer profielkeuze en gaat horizontaal of verticaal op regelwerk van doorgaans 30 cm. [VinyPlus](/merken/vinyplus) rondkant mag ook diagonaal en heeft volgens de fabrikant 40 cm hart-op-hart. Leg van beide een staal buiten naast de gevel voor u bestelt.",
  },
  {
    q: "Wanneer kies je een overzet vensterbank en wanneer een vaste kunststof vensterbank?",
    a: "Een overzet vensterbank schuift u binnen over een bestaande bank die nog stevig en vlak is, zonder breekwerk. Is de oude bank rot, hol of sterk scheef, dan kiest u een vaste kunststof vensterbank. De overzetbank is bij ons bedoeld voor binnen. Meet de lengte op drie punten en bestel op de langste maat. Hoe u meet en monteert, staat bij [overzet vensterbank](/kunststof-vensterbank).",
  },
  {
    q: "Is kunststof gevelbekleding onderhoudsvrij, en hoe maak ik het schoon?",
    a: "Volledig onderhoudsvrij is het niet. Wel is het zeer onderhoudsarm: u hoeft niet te schilderen of te beitsen. Eén tot twee keer per jaar afnemen met lauw water, milde zeep en een zachte borstel is genoeg. Laat een hogedrukreiniger, oplosmiddelen en schuurmiddelen achterwege, want die kunnen de toplaag aantasten. Werk het hele vlak, niet alleen de vlek, zodat geen banen achterblijven.",
  },
  {
    q: "Kan ik kunststof gevelbekleding zelf monteren?",
    a: "Ja, een handige klusser kan het zelf, mits u de [montage-uitleg](/blog/montage-kunststof-gevelbekleding) van het merk volgt. De kritieke punten zijn een vlak regelwerk, een doorlopende ventilatiespouw en ruimte voor uitzetting. Gebruik de hulpprofielen van hetzelfde merk, want een hoek van een ander systeem past niet. Schroef niet vast in een te krap gat. Wilt u het laten plaatsen, vraag dan een [montage-offerte](/projecten#offerte) aan.",
  },
  {
    q: "Isoleert kunststof gevelbekleding?",
    a: "De panelen zelf isoleren nauwelijks. Ze komen op een regelwerk met een ventilatieruimte, bij Keralit doorgaans 20 mm. U kunt isolatie achter het regelwerk plaatsen. Die ventilatiespouw moet wel open blijven, anders kan vocht niet weg. Het paneel is dus geen isolatieplaat. Reken de gevel en de isolatie apart.",
  },
  {
    q: "Heb ik een vergunning nodig voor kunststof gevelbekleding?",
    a: "Vaak is het technisch vergunningvrij. Aan de achtergevel, of aan een zijgevel die niet naar de openbare weg kijkt, is het vaak ook ruimtelijk vergunningvrij. Dat is geen automatische ja. Check altijd de Vergunningcheck van het Omgevingsloket, vooral bij de voorgevel, welstand, een monument of een beschermd stads- of dorpsgezicht. De check staat op https://omgevingswet.overheid.nl/checken.",
  },
  {
    q: "Wat zijn de nadelen van kunststof gevelbekleding?",
    a: "De aanschaf kan hoger uitvallen dan bij hout. Het onderhoud is daarna lager, omdat u niet hoeft te schilderen. Bij diepe schade vervangt u meestal een heel paneel, want schuren en overschilderen werkt niet. Het materiaal zet uit in de zon, vooral in een donkere kleur op een zuidgevel. Uitzetruimte en een goede montage zijn dan essentieel. Het voelt ook niet hetzelfde als echt hout.",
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
    description: "380 mm over je oude bank, voor binnen, met eindkappen.",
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
    description: "Gevel en kozijnen tegelijk renoveren. Montage door ons, in één offerte.",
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
