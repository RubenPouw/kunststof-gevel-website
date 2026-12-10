import { categoryPath } from "@/data/seo/category-pages";
import { ZIERER_MANUAL } from "@/lib/catalog/manuals";

export type SeoSection = {
  heading: string;
  /** 3 nest onder de vorige kop. Standaard is een h2. */
  level?: 2 | 3;
  paragraphs: string[];
  list?: { ordered?: boolean; items: string[] };
  /** Vergelijking. Koppen en cellen zijn platte tekst, met dezelfde inline links als alinea's. */
  table?: { headers: string[]; rows: string[][] };
  /** Alinea's na de lijst. */
  after?: string[];
  image?: { src: string; alt: string; place?: "before" | "after" };
};

export type SeoFaq = {
  q: string;
  a: string;
};

export type SeoLink = {
  href: string;
  label: string;
  slugs?: string[];
};

export type BrandProfileTile = {
  href: string;
  label: string;
  detail: string;
};

export type BrandStory = {
  slug: string;
  metaTitle: string;
  /** Title already includes the site name, so the layout template must not append it. */
  absoluteTitle?: boolean;
  /** Visible H1. Falls back to the brand name. */
  heading?: string;
  description: string;
  lead: string;
  profiles?: BrandProfileTile[];
  sections: SeoSection[];
  faqs: SeoFaq[];
  links: SeoLink[];
};

export const brandStories: BrandStory[] = [
  {
    slug: "keralit",
    metaTitle: "Keralit assortiment",
    heading: "Keralit assortiment",
    description:
      "Keralit assortiment: panelen, dakranden en profielen. Sponning, potdeksel en hulpstukken. De gevelplanken staan op de landingspagina.",
    lead: "De gevelplanken staan op [Keralit gevelbekleding](/keralit-gevelbekleding). Deze pagina is het bredere assortiment, met dakranden en hulpstukken erbij. Keralit is een stijf paneel met een fijne houtstructuur, voor een gevel die strak moet blijven.",
    sections: [
      {
        heading: "Wanneer Keralit",
        paragraphs: [
          "Keralit blijft vlakker dan volschuim. Dat ziet u op lange gevels en op topgevels waar zon op staat. De structuur is fijner dan bij de meeste volschuimpanelen.",
          "De kleurvastheid zit in dezelfde orde als de andere systemen die wij voeren: 10 jaar op kleur en vorm, mits de ventilatiespouw en de regels volgens voorschrift zitten.",
        ],
      },
      {
        heading: "Profielen die wij voeren",
        paragraphs: [
          "Sponning en potdeksel zijn de gangbare Keralit-profielen, plus hoekstukken, verbinders en startprofielen in dezelfde kleur. Werkende breedte staat per artikel bij het product, zodat de m²-calculator het paneelaantal kan uitrekenen.",
          "Hulpstukken bestelt u in dezelfde order. Een gevel zonder eind- en hoekprofiel is geen afgewerkt systeem.",
        ],
      },
    ],
    faqs: [
      {
        q: "Keralit of VinyPlus?",
        a: "Keralit is stijver en fijner van structuur. VinyPlus is volschuim en scherper in prijs, met dezelfde garantie-orde. Vraag van beide een staal aan en leg ze buiten naast elkaar.",
      },
      {
        q: "Moet Keralit geschilderd worden?",
        a: "Nee. Reinigen met water en een zachte borstel is het onderhoud. Schilderen hoort er niet bij.",
      },
    ],
    links: [
      { href: "/blog/keralit-of-vinyplus", label: "Vergelijk Keralit en VinyPlus" },
      { href: "/staalaanvraag", label: "Kleurstalen aanvragen" },
      { href: "/projecten#offerte", label: "Offerte met montage" },
    ],
  },
  {
    slug: "vinyplus",
    metaTitle: "VinyPlus gevelbekleding kopen | Panelen en profielen",
    absoluteTitle: true,
    heading: "VinyPlus gevelbekleding",
    description:
      "VinyPlus gevelbekleding: rondkant, rabat, Quattro en Vario. Gratis kleurstaal, 10 jaar fabrieksgarantie, levering in max. 3 werkdagen.",
    lead: "VinyPlus is kunststof gevelbekleding van volschuim, met een geborstelde structuur en een V-naad. Je kiest uit rondkant 150 mm, rabat 150 mm, Quattro 299 mm en Vario 299 mm, plus de bijpassende aluminium montageprofielen. Rondkant mag horizontaal, verticaal en diagonaal, rabat alleen horizontaal. Producten op voorraad heb je in max. 3 werkdagen in huis. Twijfel je over de kleur, vraag eerst een gratis staal aan. Dakranden in dezelfde kleur staan bij de [VinyPlus boeidelen](/vinyplus-dakranden/).",
    sections: [
      {
        heading: "Wat u aan VinyPlus heeft",
        paragraphs: [
          "De panelen zijn licht, UV-bestendig en gesloten van oppervlak. De V-naad houdt de naad strak bij horizontale montage. Aluminium start-, eind- en hoekprofielen horen bij het systeem, niet bij het paneel zelf.",
          "VinyPlus is een van de merken [kunststof gevelbekleding](/) in ons assortiment, naast Keralit en Eurotexx.",
          "Rabat en rondkant zijn de profielen die het meest meegaan. Dakranden van VinyPlus sluiten in kleur aan op de gevel, zodat overstek en wand één familie blijven.",
        ],
      },
      {
        heading: "Montage",
        paragraphs: [
          "Regels, een vrije ventilatiespouw en een startprofiel onderaan. Schroefgaten iets ruimer boren, want het paneel werkt in de lengte. De uitgewerkte volgorde staat in de montage-uitleg.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is VinyPlus minder sterk dan Keralit?",
        a: "Het paneel is volschuim en daardoor minder stijf. Op een regelmatige achterconstructie is dat geen probleem. Op een oneffen ondergrond ziet u het eerder dan bij een stijf paneel.",
      },
      {
        q: "Zitten de montageprofielen bij de prijs?",
        a: "Nee. Start-, hoek- en eindprofielen zijn aparte artikelen. De offerte telt ze mee; in de winkelwagen voegt u ze zelf toe.",
      },
      {
        q: "Kan VinyPlus ook diagonaal gemonteerd worden?",
        a: "Ja, VinyPlus rondkant en Shadow mogen horizontaal, verticaal en diagonaal. Rabatdelen mogen alleen horizontaal. Quattro en Vario mogen horizontaal of verticaal. Volg de fabrikant: regelwerk doorgaans 40 cm hart-op-hart, en houd ruimte voor uitzetting in de afwerkprofielen. Een diagonaal vlak vraagt meer zaagwerk, dus tel snijverlies mee. Bestel de hulpprofielen van VinyPlus erbij, niet van een ander merk.",
      },
      {
        q: "Hoe maak ik VinyPlus schoon?",
        a: "VinyPlus is onderhoudsarm. Schilderen hoeft niet. Eén tot twee keer per jaar afnemen met lauw water, milde zeep en een zachte borstel is genoeg. U kunt ook VinyPlus reiniger gebruiken. Laat een hogedrukreiniger, oplosmiddelen en schuurmiddelen achterwege, want die kunnen de toplaag aantasten. Werk het hele vlak, zodat geen banen achterblijven.",
      },
    ],
    links: [
      { href: "/blog/montage-kunststof-gevelbekleding", label: "Montage-uitleg" },
      { href: "/blog/keralit-of-vinyplus", label: "Keralit of VinyPlus" },
      { href: "/gevelbekleding?merk=vinyplus", label: "VinyPlus in het assortiment" },
    ],
  },
  {
    slug: "eurotexx",
    metaTitle: "Eurotexx gevelbekleding",
    description:
      "Eurotexx potdeksel en rabat voor renovatie, met eindprofielen en hulpstukken in dezelfde kleuren.",
    lead: "Eurotexx is het renovatieprofiel: potdeksel en rabat met een houtlook, en eindprofielen die in dezelfde kleur meelopen.",
    sections: [
      {
        heading: "Potdeksel en rabat",
        paragraphs: [
          "Eurotexx is een van de merken binnen onze [kunststof gevelbekleding](/).",
          "Potdeksel geeft een overlap die lijkt op klassiek hout. Dubbel rabat dekt breder per paneel en is daarmee vlotter te zetten op een lange wand. Beide horen bij dezelfde kleurfamilie, zodat hoeken en dagkanten niet afwijken.",
          "Het tweedelige eindprofiel sluit de zijkant af. Bestel het in de kleur van het paneel, niet in een benaderende RAL van een ander merk.",
        ],
      },
      {
        heading: "Renovatie",
        paragraphs: [
          "Eurotexx komt vaak in de plaats van verweerd houten potdeksel. De achterconstructie moet recht en geventileerd zijn. Rotte regels vervangt u; het kunststof paneel verbergt een zachte regel niet.",
        ],
      },
    ],
    faqs: [
      {
        q: "Kan Eurotexx over bestaand hout?",
        a: "Alleen als de regels nog hard zijn en u een ventilatiespouw houdt. Zacht hout eronder haalt u weg.",
      },
    ],
    links: [
      { href: "/gevelbekleding?merk=eurotexx", label: "Eurotexx-panelen" },
      { href: "/offerte", label: "Renovatie laten rekenen" },
    ],
  },
  {
    slug: "kerrafront",
    metaTitle: "Kerrafront gevelpanelen",
    description:
      "Kerrafront brede sponningdelen voor een rustig gevelbeeld. Uni- en steenkleuren, met ruimte voor werking in de lengte.",
    lead: "Kerrafront is een brede sponning. Minder naden op de gevel, wel opletten dat het paneel in de lengte kan werken.",
    sections: [
      {
        heading: "Breed paneel",
        paragraphs: [
          "Kerrafront is een van de merken binnen onze [kunststof gevelbekleding](/).",
          "Een werkende breedte rond de 300 mm dekt een wand in minder lagen dan een smalle sponning. Het beeld is rustiger. Op een topgevel met veel schuine kanten zaagt u meer, en dat zit in het snijverlies van de calculator.",
          "Uni-kleuren en steenkleuren lopen naast elkaar. Een steenkleur vraagt een staal: op een foto valt de nerf vlakker uit dan op de gevel.",
        ],
      },
      {
        heading: "Uitzetting",
        paragraphs: [
          "Lange lengtes zetten uit in de zon. Houd de voeg aan die het montagevoorschrift noemt, en schroef niet vast in een te krap gat. Een te strakke montage is de gebruikelijke oorzaak van een bollend paneel.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is Kerrafront hetzelfde als Keralit?",
        a: "Nee. Het zijn twee systemen. Meng geen hoekprofiel van het ene merk met een paneel van het andere.",
      },
    ],
    links: [
      { href: "/blog/montage-kunststof-gevelbekleding", label: "Montage en ventilatie" },
      { href: "/staalaanvraag", label: "Staal van de steenkleur" },
    ],
  },
  {
    slug: "zierer",
    metaTitle: "Zierer steenstrips",
    description:
      "Zierer steenstrips en hoekstukken voor plint, aanbouw en latei. Geen gesloten rabatgevel, wel een steenbeeld in kunststof.",
    lead: "Zierer is steenstrip, geen rabat. U gebruikt het op een plint, een aanbouw of een latei waar metselwerk te zwaar of te laat is.",
    sections: [
      {
        heading: "Waar het past",
        paragraphs: [
          "De strip bootst een steenverband na, inclusief hoekstukken zodat de hoek niet een gezaagde zijkant toont. Het is lichter dan echte steen en vraagt een vlakke, dragende plaat of regel.",
          "Een hele woning in rabat en alleen de plint in Zierer is een gangbare combinatie. Houd een knip tussen de twee systemen; ze delen geen profiel.",
        ],
      },
    ],
    faqs: [
      {
        q: "Telt de m²-calculator ook voor steenstrips?",
        a: "De calculator op het paneel rekent met werkende breedte van gevelpanelen. Voor strips rekent u het vlak en de hoekstukken apart, of u vraagt een offerte.",
      },
    ],
    links: [
      { href: ZIERER_MANUAL.href, label: `${ZIERER_MANUAL.label} (PDF)` },
      { href: "/offerte", label: "Offerte voor plint en gevel" },
      { href: "/gevelbekleding", label: "Naar gevelbekleding" },
    ],
  },
  {
    slug: "profex",
    metaTitle: "Profex kunststof gevelbekleding | kunststof-gevel.nl",
    absoluteTitle: true,
    heading: "Profex kunststof gevelbekleding",
    description:
      "Profex gevelbekleding: velling, dubbel rabat en potdeksel. Houtstructuur, onderhoudsarm, kleurvast, nooit meer schilderen. Levering in max. 3 werkdagen.",
    lead: "Profex is kunststof gevelbekleding met een houtstructuur. U kiest velling, dubbel rabat of potdeksel, en een boeideel voor de dakrand. De prijs op de kaart is de hele lengte.",
    profiles: [
      { href: "/merken/profex?type=velling", label: "Velling", detail: "165 mm, werkend 135 mm" },
      { href: "/merken/profex?type=rabat", label: "Dubbel rabat", detail: "300 mm, werkend 270 mm" },
      { href: "/merken/profex?type=potdeksel", label: "Potdeksel", detail: "198 mm, werkend 168 mm" },
      { href: "/merken/profex?type=dakrand", label: "Boeideel", detail: "310 mm, dikte 10 mm" },
    ],
    sections: [
      {
        heading: "Profielen",
        paragraphs: [
          "Drie gevelprofielen, elk in een lengte van 6 m en 16 mm dik. De velling heeft een schuine naad en een werkende breedte van 135 mm. Het dubbel rabat dekt 270 mm werkend, het potdeksel 168 mm. Minder naden op een lange wand, een klassiekere overlap bij potdeksel.",
          "Het boeideel is 310 mm hoog en 10 mm dik, ook 6 m. Dat is de dakrand, geen gevelplank. Hulpstukken bestelt u erbij: startprofiel, ventilatieprofiel, hoek, verbinding en stootvoeg. Een gevel zonder die profielen is geen afgewerkt systeem.",
        ],
      },
      {
        heading: "Kleuren op de gevel",
        paragraphs: [
          "De gevelplanken lopen in wit RAL 9010, lichtgrijs RAL 7035, donkergrijs RAL 7005 en cremewit RAL 9001. Dubbel rabat heeft daar crème RAL 1013 bij. Potdeksel heeft ook zwart, tegen een hogere lengteprijs.",
          "De houtstructuur ziet u pas goed op een staal, naast de bestaande gevel en in daglicht. Een foto maakt grijs vlakker dan de plank is.",
        ],
      },
      {
        heading: "Voordelen",
        paragraphs: [
          "Profex is onderhoudsarm en kleurvast. U schildert de gevel niet meer: geen beits, geen jaarlijkse lak. De houtstructuur blijft het beeld, het kunststof het werk.",
        ],
        list: {
          items: [
            "Onderhoudsarm: wassen met water en een zachte borstel",
            "Kleurvast, zonder een nieuwe verflaag",
            "Nooit meer schilderen",
            "Houtstructuur in de plank, niet een gladde plaat",
          ],
        },
      },
      {
        heading: "Toepassingen",
        paragraphs: [
          "Profex past op een woning, een recreatiewoning en een chalet. Rechte gevels en een dakrand in dezelfde familie. Op een chalet vervangt u verweerd hout zonder het gewicht van nieuwe planken in massief hout.",
          "De achterconstructie moet recht en geventileerd zijn. Zachte regels haalt u weg. Het paneel verbergt een zachte regel niet.",
        ],
      },
      {
        heading: "Montage",
        paragraphs: [
          "Onderaan het startprofiel, daarna de planken, en de ventilatie open houden. Hoeken en naden sluit u met het Profex-profiel dat bij dat model hoort. Meng geen hoek van een ander merk op een Profex-plank.",
          "Montage door Cavemen kan in dezelfde opdracht als het materiaal. U stuurt maten en foto's mee, wij rekenen planken, hulpstukken en montage in één offerte.",
        ],
      },
    ],
    faqs: [
      {
        q: "Moet ik Profex schilderen?",
        a: "Nee. De plank is onderhoudsarm en kleurvast. Nooit meer schilderen: afnemen met water is het onderhoud.",
      },
      {
        q: "Wat is de prijs, per meter of per lengte?",
        a: "De prijs op de kaart is de hele lengte, inclusief btw. Een gevelplank is 6 m. Start-, ventilatie-, hoek- en verbindingsprofielen zijn 3 m. Buitenhoek, verbinding en stootvoeg zijn per stuk. Daarnaast staat de prijs per m², gerekend met de werkende breedte.",
      },
      {
        q: "Hoe snel wordt Profex geleverd?",
        a: "Levering in max. 3 werkdagen wanneer de kleur op voorraad is. Staat een kleur er niet, dan hoort u de levertijd voordat u bestelt.",
      },
      {
        q: "Kan Cavemen de gevel monteren?",
        a: "Ja. Montage door Cavemen regelt u via de offerte. Materiaal en montage kunnen in één opdracht.",
      },
      {
        q: "Welke hulpstukken heb ik nodig?",
        a: "Minimaal een startprofiel en een ventilatieprofiel, plus een hoek of buitenhoek waar de gevel draait. Een stootvoeg waar twee lengtes elkaar raken. De bijpassende artikelen staan bij elk paneel.",
      },
    ],
    links: [
      { href: "/gevelbekleding", label: "Alle gevelbekleding" },
      { href: "/hulpstukken", label: "Accessoires" },
      { href: "/offerte-montage", label: "Montage door Cavemen" },
      { href: "/staalaanvraag", label: "Kleurstalen aanvragen" },
    ],
  },
  {
    slug: "milexx",
    metaTitle: "Milexx dakranden",
    description:
      "Milexx volschuim dakranden en hoeken voor een kunststof overstek, in kleur afgestemd op de gevel.",
    lead: "Milexx is de dakrand: volschuim boeidelen en hoeken die een kunststof overstek afmaken.",
    sections: [
      {
        heading: "Overstek en gevel",
        paragraphs: [
          "Een nieuwe gevel met een verweerde houten boei blijft een half werk. Milexx dekt de dakrand af in een kleur die bij het gevelmerk past. Hoeken zijn aparte stukken; reken ze per hoek, niet per m² paneel.",
          "De montage volgt de dakrand, niet de gevelregel. Houd de ventilatie van de gevel vrij waar de boei eroverheen komt.",
        ],
      },
    ],
    faqs: [
      {
        q: "Hoort Milexx bij één gevelmerk?",
        a: "Nee. U stemt de kleur af. Het blijft een eigen artikelgroep onder dakranden.",
      },
    ],
    links: [
      { href: categoryPath("dakranden"), label: "Dakranden bekijken" },
      { href: "/offerte", label: "Gevel en dakrand in één offerte" },
    ],
  },
  {
    slug: "milinboard",
    metaTitle: "Milinboard vensterbanken",
    description:
      "Milinboard kunststof vensterbanken en overzetbanken, inclusief eindkappen, voor kozijnafwerking.",
    lead: "Milinboard is de vensterbank: kunststof banken en overzetbanken, met eindkappen zodat de zijkant dicht is.",
    sections: [
      {
        heading: "Kozijnafwerking",
        paragraphs: [
          "Een overzetbank schuift over een bestaande bank heen als die nog vast zit en de maat klopt. Een nieuwe bank vervangt het blad. Eindkappen en aansluitprofielen bestelt u per kozijn, niet per strekkende meter gevel.",
          "De kleur hoeft niet gelijk te zijn aan de gevel. Veel woningen houden een lichte bank bij een donker paneel. Een staal naast het kozijn scheelt een miskleur.",
        ],
      },
    ],
    faqs: [
      {
        q: "Zit de vensterbank in de m²-prijs van de gevel?",
        a: "Nee. De indicatie per m² geldt voor gevelbekleding. Banken rekent u per stuk of via de offerte.",
      },
    ],
    links: [
      { href: categoryPath("vensterbanken"), label: "Vensterbanken" },
      { href: "/kunststof-kozijnen", label: "Kunststof kozijnen" },
    ],
  },
  {
    slug: "unipanel",
    metaTitle: "Unipanel bouwpanelen",
    description: "Unipanel bouwpanelen en bijpassende afwerking voor overstek en wand.",
    lead: "Unipanel is een bouwpaneel voor overstek en wand. De breedtes lopen uiteen, de kleur meestal wit of een folie.",
    sections: [
      {
        heading: "Waar het past",
        paragraphs: [
          "Een overstek of een plafond vraagt een vlak paneel, geen rabat. Unipanel dekt die vlakken. Hulpstukken zoals sierlijst en schroeven bestelt u erbij, in dezelfde order.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is Unipanel een gevelpaneel?",
        a: "Nee. Het is een bouwpaneel voor overstek en wand. Voor de gevel zelf kiest u Keralit, VinyPlus of een vergelijkbaar systeem.",
      },
    ],
    links: [
      { href: "/offerte", label: "Offerte voor overstek" },
      { href: categoryPath("dakranden"), label: "Dakranden" },
    ],
  },
  {
    slug: "florence",
    metaTitle: "Florence plafondpanelen",
    description: "Florence plafondpanelen voor binnen en buiten, met profielen en plinten.",
    lead: "Florence is een plafondpaneel. Binnen of buiten, met een verbinding en een plint in dezelfde lijn.",
    sections: [
      {
        heading: "Plafond, geen gevel",
        paragraphs: [
          "De panelen zijn licht en bedoeld voor een plafond of een overstek, niet voor een gevel die in de regen staat als rabat. Lengtes staan bij het artikel, vaak rond de 270 cm.",
        ],
      },
    ],
    faqs: [
      {
        q: "Kan ik Florence buiten gebruiken?",
        a: "Er is een buitenplafondpaneel. Gebruik dat voor een overstek. Een binnenpaneel hoort binnen.",
      },
    ],
    links: [
      { href: "/plafondpanelen", label: "Plafondpanelen" },
      { href: "/offerte", label: "Plafond laten rekenen" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    slug: "hpl-compact-exterieur",
    metaTitle: "HPL Compact Exterieur",
    description: "HPL Compact Exterieur, 3050 × 1300 × 6 mm, hele plaat voor buiten.",
    lead: "HPL Compact Exterieur is de plaat voor buiten. U krijgt hem heel: 3050 × 1300 mm, 6 mm dik, 3,965 m².",
    sections: [
      {
        heading: "Buiten, met een spouw",
        paragraphs: [
          "Zet de plaat op een geventileerde achterconstructie. Kit de spouw niet dicht. De kleur kiest u in de filter, of via een staal buiten.",
          "Wij zagen de plaat niet. Reststukken blijven van u.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is dit een gevelpaneel met sponning?",
        a: "Nee. Het is een vlakke plaat. Voor een rabatnaad neemt u een gevelpaneel.",
      },
    ],
    links: [
      { href: "/hpl-plaat", label: "Alle HPL platen" },
      { href: "/staalaanvraag", label: "Staal aanvragen" },
    ],
  },
  {
    slug: "hpl-fr",
    metaTitle: "FR brandvertragend",
    description: "Brandvertragende HPL plaat, 3050 × 1300 × 6 mm, hele plaat.",
    lead: "FR brandvertragend is dezelfde plaatmaat, gekozen als het bestek een brandvertragende plaat vraagt.",
    sections: [
      {
        heading: "Geen verzonnen klasse",
        paragraphs: [
          "Op deze pagina staat geen brandklasse. Die hoort op het artikel of in het document van de lijn, niet als een losse belofte.",
          "De plaat is 3,965 m² en gaat heel de deur uit.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is FR hetzelfde formaat als Compact Exterieur?",
        a: "Ja. 3050 × 1300 × 6 mm. Het verschil zit in de brandvertragende opbouw, niet in de rekenmaat.",
      },
    ],
    links: [{ href: "/hpl-plaat", label: "Alle HPL platen" }],
  },
  {
    slug: "renolit",
    metaTitle: "Renolit eenzijdig",
    description: "Renolit eenzijdig, HPL plaat met decor aan één kant. Hele plaat van 3,965 m².",
    lead: "Renolit eenzijdig heeft de decorlaag aan één kant. De plaatmaat is 3050 × 1300 × 6 mm.",
    sections: [
      {
        heading: "Eén zichtzijde",
        paragraphs: [
          "Reken ermee dat de decorlaag aan één kant zit. De achterkant is geen tweede zichtzijde.",
          "Filter op kleur of RAL. Wij zagen de plaat niet op maat.",
        ],
      },
    ],
    faqs: [
      {
        q: "Kan ik beide kanten als zichtzijde gebruiken?",
        a: "Nee. Eenzijdig betekent één decorzijde.",
      },
    ],
    links: [{ href: "/hpl-plaat", label: "Alle HPL platen" }],
  },
  {
    slug: "abet",
    metaTitle: "Abet HPL",
    description: "Abet HPL platen, 3050 × 1300 × 6 mm, hele plaat, filter op kleur en RAL.",
    lead: "Abet is een decorlijn in de HPL platen. U kiest de kleur of de RAL. De plaat wordt heel geleverd.",
    sections: [
      {
        heading: "Kleur, dan het aantal",
        paragraphs: [
          "Filter de lijst op kleur of op RAL. Daarna telt Platen nodig het vlak om naar hele platen van 3,965 m².",
        ],
      },
    ],
    faqs: [
      {
        q: "Zit zaagwerk bij de prijs?",
        a: "Nee. U bestelt de hele plaat.",
      },
    ],
    links: [{ href: "/hpl-plaat", label: "Alle HPL platen" }],
  },
];

export function getBrandStory(slug: string) {
  return brandStories.find((story) => story.slug === slug);
}
