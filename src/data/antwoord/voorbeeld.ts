import type { AntwoordPage } from "./types";

/** Placeholder. published blijft false tot Content een echte pagina aanlevert. */
export const voorbeeldAntwoord: AntwoordPage = {
  slug: "voorbeeld-niet-publiceren",
  published: false,
  title: "Voorbeeld antwoordpagina",
  description: "Placeholder voor Content. Deze pagina is niet gepubliceerd.",
  answer: [
    "Dit bestand laat zien hoe een antwoordpagina is opgebouwd.",
    "De pagina heeft geen route en staat niet in de sitemap.",
    "Een prijs hoort van de productpagina in de shop, niet uit een schatting.",
  ],
  table: {
    caption: "Specificaties",
    headers: ["Onderdeel", "Waarde"],
    rows: [
      ["Profiel", "in te vullen door Content"],
      ["Prijs", "alleen de prijs van de productpagina, geen schatting"],
    ],
  },
  sections: [
    {
      heading: "Toelichting",
      paragraphs: [
        "Na het korte antwoord en de tabel komt de uitleg. Houd vragen en antwoorden gelijk aan de tekst die de bezoeker ziet.",
        "Laat published op false staan tot de tekst klaar is.",
      ],
    },
  ],
  faqs: [
    {
      q: "Is dit voorbeeld online te zien?",
      a: "Nee. Zolang published op false staat, is er geen route en geen vermelding in de sitemap.",
    },
  ],
};
