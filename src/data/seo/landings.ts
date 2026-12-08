import type { Metadata } from "next";

import { categoryPageSeo, pageSeo } from "@/data/seo/category-pages";
import { euroPlain, FREE_SHIPPING_FROM } from "@/lib/format";

import type { SeoFaq, SeoLink, SeoSection } from "./brands";

export const landingSlugs = [
  "keralit-gevelbekleding",
  "zierer-steenstrips",
  "kunststof-vensterbank",
] as const;

export type LandingSlug = (typeof landingSlugs)[number];

export type LandingStory = {
  slug: LandingSlug;
  kicker: string;
  title: string;
  metaTitle: string;
  description: string;
  intro: string;
  sampleHref: string;
  sections: SeoSection[];
  faqs: SeoFaq[];
  links: SeoLink[];
};

type LandingProduct = {
  brandSlug: string;
  category: string;
  profileType: string;
  name: string;
};

export function isLandingSlug(slug: string): slug is LandingSlug {
  return (landingSlugs as readonly string[]).includes(slug);
}

/** Products that belong on the ranking page, not the whole shop. */
export function landingMatches(slug: LandingSlug, product: LandingProduct) {
  if (slug === "keralit-gevelbekleding") {
    return product.brandSlug === "keralit" && product.category === "gevelbekleding";
  }
  if (slug === "zierer-steenstrips") {
    return product.brandSlug === "zierer" || product.profileType === "steenstrip";
  }
  return product.profileType === "vensterbank" || /vensterbank/i.test(product.name);
}

export const landingStories: Record<LandingSlug, LandingStory> = {
  "keralit-gevelbekleding": {
    slug: "keralit-gevelbekleding",
    kicker: "Keralit",
    title: pageSeo.keralit.h1,
    metaTitle: pageSeo.keralit.title,
    description:
      "Keralit gevelbekleding (kunststof Keralit): sponning 143, 167, 190 mm en potdeksel 177 mm, plus profielen. Gratis kleurstaal, op voorraad in max. 3 werkdagen.",
    intro:
      "Keralit gevelbekleding, ook gezocht als kunststof Keralit, bestel je bij ons als Keralit planken van 600 cm, met de prijs direct bij elk paneel. Kies uit vier modellen: sponning 143, 167 of 190 mm en potdeksel 177 mm, in tientallen kleuren. Alle montageprofielen, schroeven en reiniger bestel je in dezelfde order. Vraag eerst gratis een kleurstaal aan. Op voorraad heb je het binnen max. 3 werkdagen in huis. Montage door ons, indicatie circa €200 per m², altijd na een offerte op maat.",
    sampleHref: "/staalaanvraag?groep=gevel",
    sections: [
      {
        heading: "Keralit panelen in vier modellen",
        paragraphs: [
          "Keralit sponning 143 mm is het meest gekozen profiel, met een strak en rustig lijnenspel. Sponning 167 mm is een breder deel voor woningen, dakkapellen en topgevels, per lengte van 600 cm. Sponning 190 mm heeft een smalle sponning, voor een moderne gevel. Potdeksel 177 mm overlapt en geeft zachte schaduwlijnen, voor een klassieke uitstraling.",
          "Twijfel je tussen horizontaal en verticaal, lees dan de uitleg bij kunststof rabatdelen horizontaal of verticaal.",
        ],
      },
      {
        heading: "Keralit planken: zo bestel je ze",
        paragraphs: [
          "Zoekers die Keralit planken intoetsen, bedoelen dezelfde sponning- en potdekselpanelen. Je koopt per plank van 600 cm. Reken je gevel om met werkende breedte x 6 meter = m2 per plank, en tel daarna startprofiel, hoeken, eindprofiel, verbindstukken en RVS-schroeven mee.",
          "De actuele prijs per plank staat op de productkaart bij elk paneel. Die kaart is de bron. Er staat geen vaste prijslijst in deze tekst.",
        ],
      },
      {
        heading: "Waar is Keralit van gemaakt?",
        paragraphs: [
          "De basis is Fiberyl, een mix van duurzame, deels gerecyclede kunststoffen. Daardoor blijven krimp en uitzetting beperkt. Een UV-bestendige toplaag houdt de kleur vast. Keralit rot, barst en schilfert niet zoals hout. Schoonmaken doe je af en toe met water en een mild schoonmaakmiddel.",
        ],
      },
      {
        heading: "Profielen voor een strakke afwerking",
        paragraphs: [
          "Je begint met een startprofiel met ventilatie van 22 of 50 mm. Hoeken werk je af met inwendige en uitwendige hoekprofielen, de bovenkant met een eindprofiel. Monteer je verticaal, dan gebruik je het Keralit omrandingsprofiel als onderrand. Het profiel is 4 meter lang en heeft stansgaten, zodat er geen water in blijft staan.",
          "Maak de gevel af met een dakrand in dezelfde stijl bij de Keralit boeidelen.",
        ],
      },
      {
        heading: "Kleur kiezen en bestellen",
        paragraphs: [
          `Keralit is er in tientallen kleuren, van houtnerf zoals natuur eiken en vergrijsd ceder tot RAL-kleuren zoals antraciet (RAL 7016). Twijfel je? Vraag een gratis kleurstaal aan. Op de kunststof zit 10 jaar garantie. Producten op voorraad heb je binnen max. 3 werkdagen in huis en vanaf ${euroPlain(FREE_SHIPPING_FROM)} is de verzending gratis. Groot project? Vraag een offerte aan.`,
          "Keralit is een van onze merken [kunststof gevelbekleding](/), naast VinyPlus en Eurotexx.",
        ],
      },
    ],
    faqs: [
      {
        q: "Welke Keralit panelen kan ik bestellen?",
        a: "Vier modellen: sponning 143 mm, sponning 167 mm, sponning 190 mm en potdeksel 177 mm. De sponning 143 mm is het meest gekozen profiel. De potdeksel 177 mm geeft een klassieke uitstraling met overlappende delen.",
      },
      {
        q: "Wat kosten Keralit planken?",
        a: `Je betaalt per plank van 600 cm. De actuele prijs staat op de productkaart op deze pagina, niet in een vaste lijst. Profielen en schroeven komen erbij. Vanaf ${euroPlain(FREE_SHIPPING_FROM)} is de verzending gratis. Controleer het bedrag bij het artikel voor je bestelt.`,
      },
      {
        q: "Zijn Keralit planken hetzelfde als Keralit panelen?",
        a: "Ja. Planken, panelen en geveldelen zijn gangbare namen voor dezelfde Keralit sponning- en potdekselmodellen. In de shop zie je ze als Keralit panelen, met alle bijpassende profielen erbij.",
      },
      {
        q: "Waar is Keralit gevelbekleding van gemaakt?",
        a: "Van Fiberyl, een mix van duurzame, deels gerecyclede kunststoffen, met een UV-bestendige toplaag. Het paneel is bestand tegen regen, wind, zon en vorst, en je hoeft niet te schilderen.",
      },
      {
        q: "Waarvoor gebruik ik het omrandingsprofiel van Keralit?",
        a: "Als onderrand bij verticale montage, bijvoorbeeld met de sponning 143 mm. Je verjongt het houten regelwerk eerst 2 mm, monteert het omrandingsprofiel en plaatst daarna de geveldelen erin. Het profiel is 4 meter lang en heeft stansgaten voor de afvoer van water.",
      },
      {
        q: "Kan ik de kleur eerst in het echt zien?",
        a: "Ja. Je vraagt gratis een kleurstaal aan. Keralit is er in tientallen kleuren, van houtnerf tot RAL.",
      },
      {
        q: "Hoe snel heb ik mijn Keralit in huis?",
        a: `Producten op voorraad heb je binnen max. 3 werkdagen. Vanaf ${euroPlain(FREE_SHIPPING_FROM)} is de verzending gratis. Op de kunststof zit 10 jaar garantie.`,
      },
      {
        q: "Wat kost Keralit per m² of per meter?",
        a: "De prijs hangt af van het profiel, zoals sponningdeel 143, 167 of 190 mm of potdeksel 177 mm. Je betaalt bij ons per hele lengte, inclusief btw. Het actuele bedrag staat op de [productpagina](/keralit-gevelbekleding), en de calculator rekent je gevel om naar planken. Tel regelwerk, schroeven en afwerkprofielen mee. Die zijn aparte artikelen. Laat je het plaatsen, vraag dan een [montage-offerte](/projecten#offerte) aan.",
      },
      {
        q: "Welke Keralit kleuren zijn er?",
        a: "Keralit is leverbaar in een groot palet unikleuren en houtstructuren. Welke kleuren wij nu voeren, zie je op de productpagina. De kleur op een scherm wijkt af van de plank in daglicht. Vraag daarom eerst een [kleurstaal](/staalaanvraag?groep=gevel) aan en leg die tegen je gevel. Zo zie je nerf en kleur bij het licht op je huis, voor je bestelt.",
      },
      {
        q: "Hoe maak ik Keralit schoon?",
        a: "Een sopje van milde of groene zeep, een zachte doek of borstel, en naspoelen met water is meestal genoeg. Je kunt ook Keralitreiniger gebruiken. Gebruik geen oplosmiddelen, schuurmiddelen of een hogedrukreiniger, want die kunnen de toplaag aantasten. Doe het hele vlak, niet alleen de vlek, zodat geen banen achterblijven. Eén tot twee keer per jaar is voor de meeste gevels genoeg.",
      },
      {
        q: "Hoeveel jaar garantie zit er op Keralit?",
        a: "Volgens de fabrikant geeft Keralit 10 jaar fabrieksgarantie op het product en op de kleurechtheid. Die garantie geldt als je opslaat, monteert en onderhoudt volgens de voorschriften. De verwachte levensduur ligt in de praktijk op 25 tot 35 jaar, langer dan de garantieperiode. Bewaar je aankoopgegevens. Volg de montagehandleiding van Keralit, dan blijft de fabrieksgarantie van toepassing.",
      },
      {
        q: "Isoleert Keralit?",
        a: "Keralit zelf isoleert nauwelijks. De panelen komen op een regelwerk met een ventilatiespouw, volgens de fabrikant doorgaans 20 mm. Je kunt isolatie achter het regelwerk plaatsen. Die spouw moet open blijven, anders kan vocht niet weg. Reken het paneel dus niet als isolatieplaat.",
      },
    ],
    links: [
      { href: "/blog/rabat-horizontaal-of-verticaal", label: "Rabatdelen horizontaal of verticaal" },
      { href: "/hulpstukken", label: "Montageprofielen Keralit" },
      { href: "/boeidelen/keralit", label: "Keralit boeidelen" },
      { href: "/staalaanvraag?groep=gevel", label: "Gratis kleurstaal" },
      { href: "/kleur-kozijn-en-gevelbekleding", label: "kleur kozijn en gevelbekleding" },
      { href: "/offerte", label: "Offerte aanvragen" },
    ],
  },
  "zierer-steenstrips": {
    slug: "zierer-steenstrips",
    kicker: "Zierer",
    title: "Kunststof steenstrips (Zierer)",
    metaTitle: "Kunststof steenstrips kopen",
    description:
      "Kunststof steenstrips van Zierer: wildverband en grof, 3,4 m2 per pak. Ideaal als afwerking onder chalet of woonwagen.",
    intro:
      "De kunststof steenstrips van Zierer geven de gevel, plint of onderbouw de uitstraling van baksteen, zonder metselwerk en zonder zwaar gewicht. Ze passen als afwerking onder een chalet, woonwagen of tuinhuis, en ook op een schuur of als gemetselde look aan de binnenkant.",
    sampleHref: "/staalaanvraag?groep=gevel",
    sections: [
      {
        heading: "Steenstrips op een woonwagen",
        paragraphs: [
          "Steenstrips op een woonwagen geven een stenen look zonder metselwerk. Het paneel is licht van gewicht en vervangt een gemetselde voet.",
        ],
      },
      {
        heading: "Wildverband of grof",
        paragraphs: [
          "U kiest uit twee uitvoeringen. Zierer steenstrips wildverband geven een levendig, natuurlijk patroon. Zierer steenstrip grof geeft een robuuste, grove steenstructuur. Elk pak dekt 3,4 m², zodat u uitrekent hoeveel pakken de gevel nodig heeft.",
          "De panelen zijn licht, snel te monteren en bestand tegen weersinvloeden. Hoekstukken, startprofiel en ventilatieprofiel horen bij het systeem en staan in dezelfde lijst.",
        ],
      },
      {
        heading: "Afwerking onder chalet of woonwagen",
        paragraphs: [
          "Onder een chalet of woonwagen dekt de strip de plint af zonder een gemetselde voet. De kleur kiest u bij het pak: antraciet, geel, rood, wit en de gevlamde varianten, afhankelijk van de uitvoering.",
          "Twijfelt u over de hoeveelheid of de montage, bel of mail. Dan rekenen we het aantal pakken en de profielen mee.",
        ],
      },
    ],
    faqs: [
      {
        q: "Hoeveel dekt een pak Zierer steenstrips?",
        a: "Elk pak dekt 3,4 m², zowel wildverband als grof.",
      },
      {
        q: "Wat is het verschil tussen wildverband en grof?",
        a: "Wildverband heeft een levendig, natuurlijk patroon. Grof heeft een robuuste steenstructuur. Beide zijn kunststof strips van Zierer.",
      },
      {
        q: "Welke profielen horen erbij?",
        a: "Hoekstukken, een startprofiel en ventilatieprofielen. Die bestelt u in dezelfde order als de pakken.",
      },
    ],
    links: [
      { href: "/merken/zierer", label: "Alles van Zierer" },
      { href: "/gevelbekleding", label: "Gevelbekleding" },
      { href: "/staalaanvraag?groep=gevel", label: "Gratis kleurstaal" },
    ],
  },
  "kunststof-vensterbank": {
    slug: "kunststof-vensterbank",
    kicker: "Vensterbank",
    title: categoryPageSeo.vensterbanken.h1,
    metaTitle: categoryPageSeo.vensterbanken.title,
    description:
      "Kunststof vensterbank voor binnen, ook als overzet vensterbank kunststof. Milinboard 380 mm schuif je over de oude bank, met eindkappen. Levering in max. 3 werkdagen.",
    intro:
      "Zoek je een kunststof vensterbank voor binnen? Op deze pagina vind je overzet vensterbank kunststof van Milinboard, plus vaste kunststof vensterbanken en eindkappen. Met een overzet vensterbank kunststof werk je de oude bank af zonder breekwerk. De uitvoering van 380 mm plaats je direct over de bestaande bank en werk je af met eindkappen. Dit product is bij ons bedoeld voor binnen, niet als buitenbank. Op voorraad leveren we in max. 3 werkdagen.",
    sampleHref: "/staalaanvraag?groep=vensterbank",
    sections: [
      {
        heading: "Kunststof vensterbank: overzet of vast",
        paragraphs: [
          "Op deze pagina vind je overzet vensterbank kunststof van Milinboard, plus vaste vensterbanken en eindkappen. Een overzet vensterbank plaats je over de bestaande bank. De oude bank hoeft er niet uit en er komt geen breekwerk aan te pas. Daarom past dit bij renovatie binnen.",
        ],
      },
      {
        heading: "Waarom kunststof voor binnen?",
        paragraphs: [
          "Een vensterbank krijgt binnen zon en condens te verduren. De Milinboard overzet vensterbank is 380 mm diep. De kleur en de lengte staan bij het artikel. De zijkant werk je af met de bijpassende eindkap.",
        ],
      },
      {
        heading: "Meten en monteren in het kort",
        paragraphs: [
          "Maak de oude bank schoon en droog. Pas de vensterbank eerst droog. Zaag alleen als het artikel langer is dan de opening. Zet hem vast met lijm of kit die geschikt is voor kunststof, plaats de eindkappen en laat de lijm uitharden. Het meetverhaal staat in het blog over meten en monteren.",
        ],
      },
      {
        heading: "Wanneer kies je een vaste vensterbank?",
        paragraphs: [
          "Is de oude bank rot, hol of sterk scheef, dan is overzetten geen goed idee. Kies dan een vaste kunststof vensterbank, zoals de Milinboard vensterbank type B in 200 tot 400 mm diep, de Novaboard kunststof vensterbank in wit of crème, of de Milinboard steenlook vensterbank in natuursteenkleuren.",
        ],
      },
      {
        heading: "Bestellen",
        paragraphs: [
          `Op voorraad leveren we in max. 3 werkdagen. Kleurstalen zijn binnen 3 werkdagen thuis. Vanaf ${euroPlain(FREE_SHIPPING_FROM)} is de verzending gratis en op de kunststof zit 10 jaar garantie. Wil je de kleur eerst zien, vraag een staal aan. Groot project? Vraag een offerte aan.`,
          "Een nieuwe kunststof vensterbank binnen past goed bij een gevel van [kunststof gevelbekleding](/).",
        ],
      },
    ],
    faqs: [
      {
        q: "Wat is een overzet vensterbank?",
        a: "Een kunststof vensterbank die je over de bestaande vensterbank plaatst. De oude bank hoeft er niet uit, dus je hebt geen sloop- of breekwerk.",
      },
      {
        q: "Welke maat en kleuren zijn er?",
        a: "De Milinboard overzet vensterbank op deze pagina is 380 mm diep. De lengte en de kleur staan bij het artikel.",
      },
      {
        q: "Hoe werk ik de zijkanten af?",
        a: "Met de bijpassende eindkap. Zonder eindkap blijft de zijkant open.",
      },
      {
        q: "Wanneer kies je een overzet vensterbank en wanneer een vaste kunststof vensterbank?",
        a: "Een overzet vensterbank schuif je binnen over een bestaande bank die nog stevig en vlak is, zonder breekwerk. Is de oude bank rot, hol of sterk scheef, kies dan een vaste kunststof vensterbank. De overzetbank op deze pagina is bedoeld voor binnen. Meet eerst of de oude bank vlak genoeg is. Twijfel je, stuur een foto mee bij de [offerte](/offerte).",
      },
      {
        q: "Kan ik een overzet vensterbank zelf monteren, en hoe meet ik hem?",
        a: "Ja, binnen monteren kan in ongeveer een dagdeel. Meet de lengte op drie punten en bestel op de langste maat. Meet de diepte inclusief de neus, zodat de bank de oude rand dekt. Werk de zijkanten af met eindkappen. Lijm alleen op een schone, droge en stevige oude bank. De stappen staan in [overzet vensterbank meten en monteren](/blog/overzet-vensterbank-meten).",
      },
    ],
    links: [
      { href: "/blog/overzet-vensterbank-meten", label: "Overzet vensterbank meten en monteren" },
      {
        href: "/producten/milinboard-overzetvensterbank-380-mm",
        label: "Overzet vensterbank 380 mm",
        slugs: ["milinboard-overzetvensterbank-380-mm", "milinboard-overzetvensterbank-380"],
      },
      { href: "/kunststof-vensterbank", label: "Kunststof vensterbank" },
      { href: "/staalaanvraag?groep=vensterbank", label: "Gratis staal" },
      { href: "/offerte", label: "Offerte aanvragen" },
    ],
  },
};

export function getLandingStory(slug: string) {
  return isLandingSlug(slug) ? landingStories[slug] : undefined;
}

export function landingMetadata(slug: LandingSlug): Metadata {
  const story = landingStories[slug];
  return {
    title: { absolute: story.metaTitle },
    description: story.description,
    alternates: { canonical: `/${slug}` },
  };
}
