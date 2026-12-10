import { categoryPath } from "@/data/seo/category-pages";
import { MONTAGE_INDICATION_PHRASE } from "@/lib/cart-montage-request";
import { productNav, site } from "@/lib/site";

const CATEGORY_NOTE: Record<string, string> = {
  "/gevelbekleding": "Rabat, sponning en potdeksel.",
  "/plafondpanelen": "Plafondpanelen voor binnen en buiten.",
  [categoryPath("dakranden")]: "Boeidelen en dakranden.",
  [categoryPath("hpl-platen")]: "HPL-plaat voor gevel, dakkapel en boeiboord.",
  [categoryPath("sandwichpanelen")]: "Sandwichpanelen, heel paneel.",
  [categoryPath("composiet-vlonderplanken")]:
    "Composiet vlonderplanken en terrasplanken, met profielen, plinten, clips en terrasverhogers.",
  "/kunststof-kozijnen": "Kozijnen op maat.",
};

function item(path: string, label: string, note: string) {
  return `- [${label}](${site.origin}${path}): ${note}`;
}

/** llmstxt.org: titel, korte beschrijving, daarna links naar bestaande pagina's. */
export function llmsTxt() {
  const categories = [...productNav, { href: "/kunststof-kozijnen", label: "Kunststof kozijnen" }];
  return [
    `# ${site.name}`,
    "",
    `> Webshop van ${site.company} voor kunststof gevelbekleding, dakranden, plafondpanelen, HPL-platen, sandwichpanelen, vlonderplanken en kozijnen. Showroom op afspraak in Hedel.`,
    "",
    "Prijzen op een productpagina komen uit de shop. Deze lijst noemt geen geschat bedrag.",
    "",
    "## Hoofdcategorieën",
    "",
    ...categories.map((entry) => item(entry.href, entry.label, CATEGORY_NOTE[entry.href] ?? entry.label)),
    "",
    "## Prijzen per m²",
    "",
    item(
      "/blog/wat-kost-kunststof-gevelbekleding",
      "Gevelbekleding kosten per m²: waar hangt de prijs van af?",
      "Uitleg van de prijs per m² en de prijs per lengte.",
    ),
    "",
    "## Montage",
    "",
    item(
      "/blog/montage-kunststof-gevelbekleding",
      "Montage van kunststof gevelbekleding",
      "Zelf monteren: regels, ventilatiespouw en startprofiel.",
    ),
    item("/offerte-montage", "Montage-offerte", MONTAGE_INDICATION_PHRASE),
    "",
    "## Service",
    "",
    item("/staalaanvraag", "Kleurstalen", "Gratis kleurstalen aanvragen."),
    item("/contact", "Contact", "Contact met kunststof-gevel.nl."),
    "",
  ].join("\n");
}
