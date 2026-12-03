import { PROFILE } from "./config";
import { RAL_REQUEST_NOTE } from "./text";

/**
 * Korte uitleg bij de kozijnconfigurator.
 * Alleen feiten die al in deze repo staan. Pas de tekst hier aan.
 */
export type TooltipId =
  | "maat"
  | "profiel"
  | "indeling"
  | "scharnier"
  | "draairichting"
  | "loopdeur"
  | "schuifdeel"
  | "vulling"
  | "hoek"
  | "aansluiting"
  | "dorpel"
  | "beslag"
  | "kruk"
  | "hor"
  | "kleur"
  | "ral"
  | "glas"
  | "afstandhouder"
  | "laag-glas"
  | "gelaagd"
  | "ventilatie";

export type TooltipCopy = { label: string; text: string };

function comma(value: number) {
  return value.toFixed(1).replace(".", ",");
}

export const KOZIJN_TOOLTIPS: Record<TooltipId, TooltipCopy> = {
  maat: {
    label: "Buitenwerkse maat",
    text: "De buitenwerkse maat is de buitenkant van het nieuwe kader, in millimeters. Dat is niet het glas en niet de maat die u binnen op de vensterbank ziet. Meet de breedte op drie hoogtes en de hoogte op drie plekken, en houd de kleinste aan.",
  },
  profiel: {
    label: "Profiel",
    text: `U ziet hier het profiel voor ramen en deuren. Een 2-delige schuifpui is een ander systeem, een 4-delige pui rekenen we in de offerte. De levertijd van het kozijn is ${PROFILE.leadTimeWeeks} weken.`,
  },
  indeling: {
    label: "Indeling",
    text: "Een vast vak geeft licht en gaat voor u niet open. Een draairaam opent u helemaal, zonder kiepstand. Een draaikiepraam doet beide: u wast in de draaistand en u lucht op kiep.",
  },
  scharnier: {
    label: "Scharnierzijde",
    text: "U staat buiten, met het gezicht naar de gevel. Links betekent dat de scharnieren aan uw linkerhand zitten.",
  },
  draairichting: {
    label: "Draairichting",
    text: "Bij een deur kiest u of de vleugel naar de kamer of naar buiten draait. U kijkt daarvoor van buiten naar de gevel. Een raam in deze configurator draait naar binnen.",
  },
  loopdeur: {
    label: "Loopdeur",
    text: "Bij een stolpraam en bij openslaande deuren sluiten twee vleugels op elkaar. Eén vleugel is de loopdeur: die opent u dagelijks. De andere gaat open als u de volle breedte nodig hebt.",
  },
  schuifdeel: {
    label: "Schuivend deel",
    text: "Bij twee delen schuift één vleugel voor de andere. U kiest welk deel beweegt. De tekening toont dat van buiten.",
  },
  vulling: {
    label: "Vulling",
    text: "U kiest paneel, half glas of vol glas. Paneel is een dicht deel. Half glas is glas boven en paneel onder, vol glas loopt over de volle hoogte.",
  },
  hoek: {
    label: "Hoekuitvoering",
    text: "Bij verstek worden de profielen onder 45 graden afgezaagd en loopt de naad schuin over de hoek. Bij HVL komen de profielen haaks samen en staat de naad recht. U kiest dit in de configurator.",
  },
  aansluiting: {
    label: "Stomp of aanslag",
    text: "Stomp betekent dat het kozijn in de opening valt, zonder een lip die over de muur slaat. Met aanslag heeft het kader een rand die tegen de muur of het stelkozijn aankomt. Die rand zit in de buitenwerkse maat die u bestelt.",
  },
  dorpel: {
    label: "Onderdorpel",
    text: "Doorlopend kunststof is de onderdorpel in hetzelfde profiel. Een lage dorpel houdt de stap naar buiten klein. De uitvoering volgt in de offerte die u aanvraagt.",
  },
  beslag: {
    label: "Hang- en sluitwerk",
    text: "Hang- en sluitwerk is het beslag: scharnieren, sluiting en kruk. We vragen voor u standaard het zwaardere beslag aan, met extra sluitpunten. Een keurmerk zetten we er pas bij als de leverancier dat voor dit profiel bevestigt.",
  },
  kruk: {
    label: "Kruk",
    text: "De aanvraag bevat een kruk. Afsluitbaar betekent dat de kruk op slot kan. De kleur van de kruk kiest u apart.",
  },
  hor: {
    label: "Hor",
    text: "Een inzethor of een plisséhor vraagt u mee in de offerte. Een plisséhor is voor een deur of schuifpui. Er staat in deze stap geen bedrag bij.",
  },
  kleur: {
    label: "Kleur",
    text: `${RAL_REQUEST_NOTE} U kiest kozijn en vleugel, binnen en buiten apart, uit de snelle keuzes.`,
  },
  ral: {
    label: "RAL-code",
    text: `U vult per vlak een kleurcode in. ${RAL_REQUEST_NOTE}`,
  },
  glas: {
    label: "Glas",
    text: `HR++ is dubbel isolatieglas met een coating en een gasvulling. Triple heeft drie ruiten, isoleert verder en het pakket is dikker. Het profiel neemt glas tot ${PROFILE.glassMaxMm} mm, en in de berekening komt het kozijn op Uw ${comma(PROFILE.uwDouble)} met dubbel glas en op Uw ${comma(PROFILE.uwTriple)} met triple.`,
  },
  afstandhouder: {
    label: "Afstandhouder",
    text: "De afstandhouder zit tussen de ruiten die u kiest. Standaard is aluminium of grijs. Zwart is een warm edge.",
  },
  "laag-glas": {
    label: "Onderkant van het glas",
    text: "Zit de onderkant lager dan 85 cm vanaf de vloer, dan zetten we gelaagd glas klaar. Bij deuren en schuifpuien doen we dat aan beide kanten. U kunt die keuze wijzigen.",
  },
  gelaagd: {
    label: "Gelaagd glas",
    text: "Gelaagd glas heeft een folie tussen de ruiten. Breekt het, dan blijft de ruit in de folie hangen. Onder 85 cm, en bij deuren en schuifpuien, zetten we dat voor u klaar.",
  },
  ventilatie: {
    label: "Ventilatie",
    text: "Een nieuw kozijn sluit luchtdichter dan het hout dat eruit komt. U kiest geen rooster, een ventilatierooster in het kader, of een Duco-klep voor het kozijn. Laat u het rooster weg, dan hoort de verse lucht ergens anders vandaan te komen.",
  },
};

export type TooltipBox = { top: number; left: number; width: number; height: number };
export type TooltipSize = { width: number; height: number };

/** Houdt de ballon binnen het scherm, en zet hem erboven als eronder geen ruimte is. */
export function placeTooltip(anchor: TooltipBox, tip: TooltipSize, viewport: TooltipSize, margin = 8): TooltipBox {
  const gap = 8;
  const width = Math.min(280, Math.max(0, viewport.width - margin * 2));
  const height = tip.height;
  let left = anchor.left + anchor.width / 2 - width / 2;
  const maxLeft = Math.max(margin, viewport.width - width - margin);
  left = Math.min(Math.max(left, margin), maxLeft);
  const below = anchor.top + anchor.height + gap;
  const above = anchor.top - gap - height;
  const fitsBelow = below + height <= viewport.height - margin;
  let top = fitsBelow ? below : above;
  if (top < margin) top = margin;
  if (height > 0 && top + height > viewport.height - margin) {
    top = Math.max(margin, viewport.height - height - margin);
  }
  return { top, left, width, height };
}
