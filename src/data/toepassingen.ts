import type { ProjectUse } from "@/data/project-shop";

export type ToepassingPage = {
  slug: string;
  title: string;
  description: string;
  heading: string;
  intro: string[];
  /** Catalog brands to list as suitable panels. Dakrand pages use the dakrand category instead. */
  brands: string[];
  dakrand: boolean;
  projectUse: ProjectUse;
  cta: string;
};

export const toepassingen: ToepassingPage[] = [
  {
    slug: "dakkapel",
    title: "Gevelbekleding voor een dakkapel",
    description: "Kunststof bekleding voor een dakkapel: panelen, profielen in dezelfde kleur en een offerte op uw maten.",
    heading: "Dakkapel bekleden met kunststof",
    intro: [
      "Een dakkapel krijgt regen op de wangen en zon op de voorkant. Kunststof panelen vervangen daar het schilderwerk. U kiest één profiel en houdt de kleur aan in de hoeken en de aansluiting op het dak.",
      "Meet elke wang apart: breedte en hoogte, minus het raam. De rekenhulp op het paneel telt daar de profielen, schroeven en hoeken bij. Twijfelt u over de aansluiting op de pannen, stuur dan een foto mee met de offerte.",
    ],
    brands: ["keralit", "vinyplus", "kerrafront", "profex"],
    dakrand: false,
    projectUse: "dakkapel",
    cta: "Vraag een offerte voor uw dakkapel",
  },
  {
    slug: "dakrand",
    title: "Dakrand en boeideel in kunststof",
    description: "Dakrandpanelen en boeidelen per lengte, met eindprofiel, hoek en schroeven van dezelfde lijn.",
    heading: "Dakrand afwerken zonder schilderwerk",
    intro: [
      "De dakrand is het eerste dat verft loslaat. Een kunststof boeideel of dakrandpaneel dekt die rand af en ventileert erachter, als u het montageprofiel van dezelfde lijn gebruikt.",
      "Reken de lengte van de gootzijde en tel de hoeken waar de rand de hoek om gaat. Een korte hoogte en een lange breedte horen bij deze toepassing. Het paneel en het eindprofiel bestelt u in één kleur.",
    ],
    brands: ["keralit", "vinyplus", "milexx", "profex"],
    dakrand: true,
    projectUse: "dakrand",
    cta: "Vraag een offerte voor uw dakrand",
  },
  {
    slug: "chalet-schuur",
    title: "Chalet of schuur bekleden",
    description: "Kunststof gevelbekleding voor een chalet of schuur, met profielen in dezelfde kleur en montage via offerte.",
    heading: "Chalet en schuur in kunststof",
    intro: [
      "Een chalet of schuur bekleden doet u het liefst in één keer rondom. Kies een lijn met hoekprofielen in dezelfde folie, zodat de naad op de hoek niet een andere tint wordt.",
      "Noteer het aantal buitenhoeken en de ramen. De rekenhulp gaat uit van twee buitenhoeken tot u een ander aantal invult. Voor een heel chalet zet u dat aantal hoger. Montage door Cavemen kan via een aparte offerte.",
    ],
    brands: ["kerrafront", "keralit", "vinyplus", "profex"],
    dakrand: false,
    projectUse: "chalet",
    cta: "Vraag een offerte voor chalet of schuur",
  },
  {
    slug: "uitbouw",
    title: "Uitbouw bekleden met kunststof",
    description: "Panelen voor een uitbouw of aanbouw, met begin-, eind- en hoekprofielen in dezelfde kleur.",
    heading: "Uitbouw bekleden",
    intro: [
      "Een uitbouw is een klein vlak met veel randen: onder de goot, langs het kozijn en op de hoek naar de bestaande gevel. Het paneel is het grootste deel. De profielen maken het af.",
      "Breedte maal hoogte van de nieuwe wand, minus deur en raam, is genoeg om te starten. Bestel begin, eind, hoek en schroeven mee, in de kleur van het paneel. Zo staat de uitbouw niet half af te wachten op één profiel.",
    ],
    brands: ["vinyplus", "keralit", "kerrafront", "profex"],
    dakrand: false,
    projectUse: "uitbouw",
    cta: "Vraag een offerte voor uw uitbouw",
  },
];

export function getToepassing(slug: string) {
  return toepassingen.find((page) => page.slug === slug);
}
