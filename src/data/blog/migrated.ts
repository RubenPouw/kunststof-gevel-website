import { categoryPath } from "@/data/seo/category-pages";
import { euroPlain, FREE_SHIPPING_FROM } from "@/lib/format";

import type { BlogPost } from "./posts";

/** Rewritten from old ranking URLs. Same keyword focus, one H1, no stuffed duplicates. */
export const migratedPosts: BlogPost[] = [
  {
    slug: "vinyplus-turners-eiken",
    title: "VinyPlus Turners eiken",
    description: "Wat de kleur Turners eiken op een VinyPlus paneel doet, en wanneer een staal de foto vervangt.",
    date: "2026-04-12",
    kicker: "Kleur",
    sections: [
      {
        heading: "Een warme nerf, geen gebeitst hout",
        paragraphs: [
          "Turners eiken is een folie met een lichte, warme nerf. Op een scherm oogt die geler dan op de gevel. Naast grijs metselwerk valt de kleur stiller uit dan naast een witte boei.",
          "Wil je meer keuze in houtlook? Bekijk dan onze [kunststof gevelbekleding](/) in andere kleuren en merken.",
          "Het paneel blijft VinyPlus: volschuim, met de bijbehorende aluminium hulpstukken. De kleur verandert de montage niet.",
        ],
      },
      {
        heading: "Waar de kleur past",
        paragraphs: [
          "Een jaren-30 voorgevel die steen blijft, en een achtergevel die hout was, is een gangbare combinatie. Turners eiken houdt de achterkant warm zonder dat u die elke paar jaar beitst.",
          "Leg een staal op de muur bij zon en bij bewolking. Twee minuten buiten zegt meer dan de productfoto.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is Turners eiken een aparte plaat?",
        a: "Nee. Het is een kleur in het VinyPlus systeem. Profiel en breedte kiest u bij het artikel, de kleur in de variant.",
      },
    ],
    links: [
      { href: "/merken/vinyplus", label: "VinyPlus bekijken" },
      { href: "/staalaanvraag", label: "Kleurstaal aanvragen" },
    ],
  },
  {
    slug: "keralit-sponningdeel-167",
    title: "Keralit sponningdeel 167 mm",
    description: "Waarom het 167 mm sponningdeel een strakker gevelbeeld geeft dan smallere rabatdelen.",
    date: "2026-03-18",
    kicker: "Profiel",
    sections: [
      {
        heading: "Minder naden op dezelfde gevel",
        paragraphs: [
          "167 mm is de werkende breedte. Op een gevel van drie meter hoog zitten er minder horizontale naden in dan bij een deel van 143 mm. Het beeld is rustiger, de montage telt minder lengtes.",
          "Het 167 mm paneel is onderdeel van ons complete assortiment [Keralit gevelbekleding](/keralit-gevelbekleding), naast alle andere [kunststof gevelbekleding](/) op onze homepage.",
          "Het blijft een Keralit sponningdeel: stijf, met een fijne nerf, en met de Keralit start-, hoek- en eindprofielen. Die profielen zitten niet in de paneelprijs.",
        ],
      },
      {
        heading: "Rekenen",
        paragraphs: [
          "De calculator op het artikel gebruikt de werkende breedte en de lengte. Staat er geen lengte in de variant, dan houden we 6 meter aan en zeggen we dat erbij. Controleer de lengte voor u bestelt.",
        ],
      },
    ],
    faqs: [
      {
        q: "Kan ik 167 mm en 143 mm op één gevel mengen?",
        a: "Dat kan technisch, maar de naadhoogte verspringt. Kies één breedte per gevelvlak.",
      },
    ],
    links: [
      { href: "/merken/keralit", label: "Keralit" },
      { href: "/gevelbekleding?type=sponning", label: "Sponningdelen" },
    ],
  },
  {
    slug: "hpl-plaat",
    title: "HPL plaat voor gevel en dagkant",
    description: "Wanneer een HPL plaat past, en wanneer een gevelpaneel de betere keuze is.",
    date: "2026-02-04",
    kicker: "Plaat",
    sections: [
      {
        heading: "Plaat, geen rabat",
        paragraphs: [
          "HPL is een vlakke plaat. U gebruikt die voor een dagkant, een boeideel, een binnenwand of een vlak dat geen naadbeeld van een rabat moet hebben. Een gevel die in de regen staat als rabat of sponning dekt u met een gevelpaneel, niet met een losse plaat zonder het bijbehorende systeem.",
          "De plaat in de shop is 3050 × 1300 × 6 mm, 3,965 m², en gaat heel de deur uit. Wij zagen niet op maat. Zaagt u zelf, dan is dat uw werk op de bouw.",
        ],
      },
      {
        heading: "Montage in het kort",
        paragraphs: [
          "Houd een geventileerde spouw aan als de plaat buiten zit. Schroef of verlijm volgens het voorschrift van het plaatmerk. Kit de ventilatie niet dicht. Het onderhoud is afnemen, niet schilderen.",
        ],
      },
    ],
    faqs: [
      {
        q: "Zit HPL in de m²-prijs van gevelbekleding?",
        a: "Nee. Een plaat rekent u per hele plaat van 3,965 m². De m²-calculator met 10% snijverlies geldt voor gevelpanelen.",
      },
    ],
    links: [
      { href: "/hpl-plaat", label: "Kleur en structuur" },
      { href: "/hpl-plaat", label: "HPL platen" },
      { href: "/gevelbekleding", label: "Gevelpanelen" },
    ],
  },
  {
    slug: "condens-op-vensterbank",
    title: "Condens op een kunststof vensterbank",
    description: "Waarom een koude bank nat wordt, en welke afwerking dat beperkt.",
    date: "2026-01-20",
    kicker: "Vensterbank",
    sections: [
      {
        heading: "Koude brug, warme lucht",
        paragraphs: [
          "Condens op de bank komt van lucht die afkoelt op een koud vlak. Een nieuwe kunststof bank lost een koude dagkant niet vanzelf op. Eerst kijkt u of het kozijn en het glas de kou doorlaten, daarna of de bank de dagkant afdekt.",
          "Een overzetbank helpt als de oude bank blijft zitten en de maat klopt. Een nieuwe bank vervangt het blad. Eindkappen sluiten de zijkant, zodat er geen open kop in het zicht staat.",
        ],
      },
      {
        heading: "Wat u zelf controleert",
        paragraphs: [
          "Ventileer de ruimte. Zet geen dichte gordijnen tot op de bank als het glas veel condens geeft. Een natte bank die u laat liggen, trekt in de wand eronder.",
          "Twijfelt u over de maat, meet dan de dagmaat en de neus. De uitleg daarvoor staat bij het meten van een overzetbank.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is condens een defect van de bank?",
        a: "Meestal niet. Het is temperatuurverschil. Een bank met de juiste neus en eindkap maakt de afwerking dicht. Het glas en de ventilatie bepalen of het vlak nat wordt.",
      },
    ],
    links: [
      { href: "/blog/overzet-vensterbank-meten", label: "Overzetbank meten" },
      { href: "/blog/vensterbank-vervangen", label: "Vensterbank vervangen" },
      { href: "/blog/steenlook-vensterbank", label: "Steenlook vensterbank" },
      { href: categoryPath("vensterbanken"), label: "Vensterbanken" },
    ],
  },
  {
    slug: "overzet-vensterbank-meten",
    title: "Overzet vensterbank meten",
    description: "Welke drie maten u opneemt voor een overzetbank, en wanneer een nieuwe bank nodig is.",
    date: "2026-01-20",
    kicker: "Meten",
    sections: [
      {
        heading: "Drie maten",
        paragraphs: [
          "Meet de lengte tussen de dagkanten, de diepte van de bestaande bank inclusief de neus, en de dikte van de neus. Een overzetbank schuift over de oude bank. Is de oude bank bol, los of dikker dan de overzet toelaat, dan vervangt u het blad.",
          "Reken links en rechts een paar millimeter speling, tenzij het merk een vaste pasmaat voorschrijft. Eindkappen bestelt u per kant, niet per meter.",
        ],
      },
      {
        heading: "Monteren",
        paragraphs: [
          "De ondergrond is droog en vlak. Lijm of schroef volgens het bankmerk. Kit de naad aan het kozijn, en laat de onderkant kunnen ventileren als het merk dat vraagt. Een bank is geen gevelpaneel: de m²-calculator geldt hier niet.",
        ],
      },
    ],
    faqs: [
      {
        q: "Kan ik een overzetbank zelf plaatsen?",
        a: "Ja, als de oude bank vast zit en de maten kloppen. Bij twijfel over de neus of een scheve dagkant vraagt u de maat mee in de offerte.",
      },
    ],
    links: [
      { href: categoryPath("vensterbanken"), label: "Banken en eindkappen" },
      { href: "/offerte", label: "Maten laten controleren" },
      { href: "/blog/vensterbank-vervangen", label: "Vensterbank vervangen" },
      { href: "/blog/steenlook-vensterbank", label: "Steenlook vensterbank" },
    ],
  },
  {
    slug: "rabat-horizontaal-of-verticaal",
    title: "Kunststof rabat horizontaal of verticaal",
    description: "Het verschil in beeld en in de achterconstructie tussen horizontaal en verticaal rabat.",
    date: "2025-11-02",
    kicker: "Montage",
    sections: [
      {
        heading: "De regels draaien mee",
        paragraphs: [
          "Horizontaal rabat zet u op verticale regels. Verticaal rabat zet u op horizontale regels, met een verticale spouwlat ervoor zodat de lucht nog omhoog kan. Zonder die tweede lat verstopt de ventilatie.",
          "Het paneel zelf is hetzelfde artikel. De richting zit in de achterconstructie en in het startprofiel. Een verticaal startprofiel is een ander hulpstuk dan het horizontale.",
        ],
      },
      {
        heading: "Onderhoud",
        paragraphs: [
          "Beide richtingen spoelt u af. Verticale naden houden minder water vast, horizontale naden moet u onderaan open houden. Schilderen hoort er niet bij. Bladeren in het startprofiel haalt u weg, anders staat de gevel in een bak water.",
        ],
      },
    ],
    faqs: [
      {
        q: "Mag ik op één woning beide richtingen?",
        a: "Ja, per gevelvlak. Meng ze niet op hetzelfde vlak. De hoek tussen een horizontale en een verticale gevel lost u op met het hoekprofiel van het merk.",
      },
    ],
    links: [
      { href: "/gevelbekleding?type=rabat", label: "Rabatdelen" },
      { href: "/blog/montage-kunststof-gevelbekleding", label: "Montagevolgorde" },
      { href: "/blog/kunststof-rabatdelen-monteren", label: "Rabatdelen monteren" },
    ],
  },
  {
    slug: "vinyplus-quattro",
    title: "VinyPlus Quattro",
    description: "Wat het Quattro profiel anders maakt dan een smal rabat, en welke hulpstukken erbij horen.",
    date: "2025-06-01",
    kicker: "Profiel",
    sections: [
      {
        heading: "Een brede dekking",
        paragraphs: [
          "Quattro is een breed VinyPlus paneel, rond 299 mm werkend. U dekt een vlak met minder naden dan met een rabat van 150 mm. Het beeld is vlakker. De kleur en de nerf kiest u in de variant, niet als los artikel.",
          "Of je nu bezig bent met een renovatie, een nieuwbouwproject of gewoon een upgrade van je bestaande gevel, bekijk dan onze [kunststof gevelbekleding](/) van Keralit, VinyPlus en Eurotexx.",
          "Hulpstukken blijven van hetzelfde merk: start, buitenhoek, eind en verbinding. Een profiel van een ander merk past niet op de neus.",
        ],
      },
      {
        heading: "Wanneer u het kiest",
        paragraphs: [
          "Een strakke aanbouw of een dakkapel heeft er baat bij, omdat de naad anders het kleine vlak in stukken knipt. Een klassieke woning die potdeksel moet lijken, heeft meer aan Eurotexx potdeksel dan aan Quattro.",
          "Vraag een staal. De breedte ziet u pas als het paneel naast het kozijn ligt.",
        ],
      },
    ],
    faqs: [
      {
        q: "Zit de 299 mm in de calculator?",
        a: "Ja. De werkende breedte en de lengte bepalen hoeveel panelen een gevelvlak vraagt, plus 10% snijverlies.",
      },
    ],
    links: [
      { href: "/merken/vinyplus", label: "VinyPlus" },
      { href: "/blog/keralit-of-vinyplus", label: "VinyPlus of Keralit" },
    ],
  },
  {
    slug: "keralit-boeideel-dakrand-afwerken",
    title: "Keralit boeideel: zo werk je je dakrand strak en onderhoudsvrij af",
    description:
      "Keralit boeideel bestellen? Lees welke breedte en welk montageprofiel je nodig hebt, hoe je hoeken en ventilatie goed doet en bestel alles compleet bij Kunststof-gevel.nl.",
    date: "2026-10-22",
    kicker: "Dakrand",
    sections: [
      {
        heading: "Wat is een Keralit boeideel?",
        image: {
          src: "/blog/keralit-boeideel-dakrand.webp",
          alt: "Keralit boeideel dakrand",
          place: "before",
        },
        paragraphs: [
          "Een houten boeideel dat elke paar jaar geschuurd en geschilderd moet worden, kost je geld, tijd en steigerhuur. Een Keralit boeideel los je dat in één keer mee op: je bekleedt de dakrand met kunststof panelen die niet meer geschilderd hoeven te worden. In dit artikel lees je welke breedte je kiest, welk montageprofiel je nodig hebt, hoe je hoeken en naden netjes afwerkt en wat er allemaal op je bestellijst moet.",
          "Een boeideel is de plank aan de rand van je dak die de dakconstructie afdekt en de goot of dakbedekking afwerkt. Bij Keralit bestaat dat boeideel uit een dakrandpaneel van Fiberyl, het kunststof waar Keralit om bekend staat. De panelen zijn 10 mm dik, 600 cm lang en hebben 10 jaar garantie. Je klikt ze op een montageprofiel, dus je ziet aan de voorkant geen schroeven.",
          "Het grote verschil met hout: geen verf die afbladdert, geen houtrot en geen vaste onderhoudsronde. Even schoonmaken met water en een mild middel is genoeg.",
        ],
      },
      {
        heading: "Welke breedte heb je nodig?",
        image: {
          src: "/blog/keralit-dakrand-close-up-wit.webp",
          alt: "Kunststof dakrand afwerking",
        },
        paragraphs: [
          "De Keralit dakranden en boeidelen zijn er in vier hoogtes:",
          "Keralit dakrand paneel 200 mm",
          "Keralit dakrand paneel 250 mm",
          "Keralit dakrand paneel 300 mm",
          "Keralit dakrand paneel 350 mm",
          "Meet de hoogte van je bestaande boeideel, van onderkant tot bovenkant, en kies het paneel dat die hoogte volledig afdekt. Twijfel je tussen twee maten? Neem de bredere. Een paneel dat net te smal is, laat een streep oud hout zien en dat zie je van de straat af direct. Meet ook op meerdere plekken, want oude boeidelen zijn zelden overal even hoog.",
          "Voor de lengte reken je de totale strekkende meters van alle dakranden bij elkaar en deel je door 6 meter per paneel. Tel daar een marge bij op voor zaagverlies en hoeken.",
        ],
      },
      {
        heading: "Met of zonder overstek: kies het juiste montageprofiel",
        paragraphs: [
          "Dit is de keuze waar de meeste fouten gemaakt worden. Keralit werkt met twee montageprofielen:",
          "Zonder overstek: het Keralit dakrand boeiboordmontageprofiel. Dit schroef je op het boeideel als er geen overstek onder het dak zit. Daarna klik je het paneel erin.",
          "Met overstek: het Keralit dakrand montage profiel 10 mm. Dit gebruik je als er een dakrandpaneel als plafond in het overstek komt. Het profiel heeft een binnenmaat van 10 mm, precies de dikte van het paneel.",
          "Beide profielen bevestig je om de 30 cm. Het kliksysteem werkt in twee stappen: met de eerste klik hangt het paneel zelfstandig en kun je het nog naar links of rechts schuiven om het goed te positioneren. Zodra de hoek- en tussenstukken zitten, druk je het paneel met een tweede klik verder in het profiel. Dan zit het muurvast.",
        ],
      },
      {
        heading: "Ventilatie: sla dit niet over",
        paragraphs: [
          "Achter een dakrand moet lucht kunnen stromen. Zit het dicht, dan krijg je vocht, schimmel en vervorming door temperatuurverschillen. Gebruik daarom aan de onderzijde de geventileerde Keralit trim/kraal. De ventilatieopeningen zijn afgestemd op Keralit dakrandpanelen en je ziet ze nauwelijks. Dit profiel zet je vast met een Torx schroef in dezelfde kleur, zodat de bevestiging niet opvalt.",
        ],
      },
      {
        heading: "Klassiek of modern: de sierlijst bepaalt de uitstraling",
        paragraphs: [
          "Bovenop of onderaan de dakrand kies je de afwerking die bij je huis past:",
          "Klassiek: de Keralit trim kraal aansluiting klassiek, met de herkenbare kraal die je kent van traditionele houten boeidelen. Ideaal voor jaren 30 woningen, rijtjeshuizen en monumentale panden.",
          "Modern: de Keralit trim sierlijst modern, strak en zonder profilering. Past bij nieuwbouw, aanbouwen en dakkapellen met een rechte lijn.",
          "Kies je één stijl, houd die dan aan rondom het hele huis. Klassiek aan de voorkant en modern aan de achterkant ziet er snel rommelig uit.",
        ],
      },
      {
        heading: "Hoeken en naden netjes afwerken",
        paragraphs: [
          "Een dakrand is zo strak als de zwakste hoek. Daarom heeft Keralit voor elke aansluiting een eigen onderdeel:",
          "Uitwendige hoeken: het uitwendig hoekstuk voor het paneel, plus een hoekstuk voor de sierlijst in klassiek of modern.",
          "Naden in de lengte: tussenstukken voor paneel en sierlijst, of een H-verbindingsprofiel van 10 mm als je twee panelen in lijn wilt aansluiten.",
          "Einden: het eindprofiel van 10 mm sluit de zijkant van de dakrand af, zodat je geen open kopse kant ziet.",
          "Plaats de hoek- en tussenstukken voordat je de panelen met de tweede klik vastzet. Zo kun je de panelen nog schuiven tot alles sluit. Kleine beschadigingen of zaagranden werk je bij met de Keralit kleurstift.",
        ],
      },
      {
        heading: "Kleur kiezen",
        paragraphs: [
          "Keralit dakranden zijn er in 17 kleuren, van wit (RAL 9016), crème (RAL 9001) en licht ivoor (RAL 1015) tot antraciet (RAL 7016), zwartgrijs (RAL 7021), grafiet zwart, monumentengroen, monumentenblauw en houtlooks als golden oak en mahonie. Wit en crème kiezen veel klanten bij klassieke woningen, antraciet en zwartgrijs bij moderne gevels en dakkapellen.",
          "Combineer je de dakrand met kunststof gevelbekleding of kunststof rabatdelen? Stem de kleuren dan op elkaar af. Een dakrand in dezelfde kleur als de kozijnen is meestal de veiligste keuze.",
        ],
      },
      {
        heading: "Veelgemaakte fouten",
        image: {
          src: "/blog/keralit-boeideel-woning.webp",
          alt: "Kunststof dakrand en boeideel op een woning",
        },
        paragraphs: [
          "Het verkeerde montageprofiel bestellen. Eerst bepalen of er een overstek is, dan pas bestellen.",
          "Te smal paneel. Altijd op meerdere plekken meten en bij twijfel de bredere maat.",
          "Geen ventilatie. Zonder geventileerde trim/kraal loop je risico op vocht en vervorming.",
          "Rot hout niet vervangen. Keralit bekleedt je boeideel, het herstelt geen rotte ondergrond. Vervang slecht hout eerst.",
          "Verkeerde schroeven. Gebruik roestvrije schroeven, bijvoorbeeld rvs A4 schroeven, zodat je over een paar jaar geen roestsporen ziet.",
        ],
      },
      {
        heading: "Je bestellijst in het kort",
        paragraphs: [
          "Dakrandpanelen in de juiste hoogte (200, 250, 300 of 350 mm)",
          "Montageprofiel: boeiboordmontageprofiel zonder overstek, of montageprofiel 10 mm met overstek",
          "Geventileerde trim/kraal",
          "Sierlijst klassiek of modern",
          "Hoekstukken, tussenstukken, eindprofielen en eventueel H-verbindingsprofielen",
          "Rvs schroeven en Torx schroeven op kleur",
          "Keralit kleurstift voor de afwerking",
          `Alle onderdelen staan bij elkaar op de pagina Keralit dakranden en boeidelen. Vanaf ${euroPlain(FREE_SHIPPING_FROM)} is de verzending gratis. Heb je een groot project of veel strekkende meters? Vraag via die pagina een prijs op maat aan.`,
        ],
      },
      {
        heading: "Eerst de kleur in het echt zien?",
        paragraphs: [
          "Een kleur op je scherm is niet hetzelfde als een kleur in het daglicht tegen je eigen gevel. Vraag een staal aan met onderwerp Staalaanvraag en zet erbij welke kleur je wilt zien.",
        ],
      },
      {
        heading: "Kort samengevat",
        paragraphs: [
          "Met een Keralit boeideel ben je voorgoed af van schilderen. Meet de hoogte goed, kies het montageprofiel op basis van wel of geen overstek, zorg voor ventilatie met de geventileerde trim/kraal en werk elke hoek en naad af met het juiste onderdeel. Dan heb je een dakrand die jarenlang strak blijft.",
        ],
      },
    ],
    faqs: [
      {
        q: "Welke breedte heb je nodig?",
        a: "Meet de hoogte van je bestaande boeideel, van onderkant tot bovenkant, en kies het paneel dat die hoogte volledig afdekt. Twijfel je tussen twee maten? Neem de bredere.",
      },
      {
        q: "Welk montageprofiel gebruik je met een overstek?",
        a: "Met overstek gebruik je het Keralit dakrand montage profiel 10 mm, als er een dakrandpaneel als plafond in het overstek komt. Zonder overstek schroef je het boeiboordmontageprofiel op het boeideel.",
      },
      {
        q: "Waarom moet de dakrand ventileren?",
        a: "Achter een dakrand moet lucht kunnen stromen. Zit het dicht, dan krijg je vocht, schimmel en vervorming door temperatuurverschillen.",
      },
    ],
    links: [
      { href: "/boeidelen/keralit", label: "Keralit dakranden en boeidelen" },
      { href: "/keralit-gevelbekleding", label: "Keralit gevelbekleding" },
      { href: "/producten/keralit-dakrandpaneel-200mm", label: "Keralit dakrand paneel 200 mm" },
      { href: "/producten/keralit-dakrandpaneel-250mm", label: "Keralit dakrand paneel 250 mm" },
      { href: "/producten/keralit-dakrandpaneel-300mm", label: "Keralit dakrand paneel 300 mm" },
      { href: "/producten/keralit-dakrandpaneel-350mm", label: "Keralit dakrand paneel 350 mm" },
      { href: "/producten/keralit-dakrand-boeiboordmontageprofiel", label: "Boeiboordmontageprofiel" },
      { href: "/producten/keralit-dakrandmontageprofiel-10mm", label: "Montageprofiel 10 mm" },
      { href: "/producten/trim-kraal-vent-keralit-dakrand", label: "Geventileerde trim/kraal" },
      { href: "/producten/trim-kraal-sierlijst-klassiek", label: "Trim kraal aansluiting klassiek" },
      { href: "/producten/trim-kraal-sierlijst-modern", label: "Trim sierlijst modern" },
      { href: "/producten/uitwendig-hoekstuk-350mm-keralit-dakrand", label: "Uitwendig hoekstuk" },
      { href: "/producten/rvs-a4-schroef-alu-hout-zelfborend-4-2x23-100st", label: "Rvs A4 schroeven" },
      { href: "/gevelbekleding", label: "Kunststof gevelbekleding" },
      { href: "/rabatdelen", label: "Kunststof rabatdelen" },
      { href: "/staalaanvraag", label: "Staalaanvraag" },
    ],
  },
];
