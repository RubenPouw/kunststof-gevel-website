import { site } from "@/lib/site";

import type { AccessoryRole } from "@/lib/facade/match";

export const GEVEL_PATH = "/gevel-compleet";

export const GEVEL_TITLE = "Is uw gevel compleet?";

export const GEVEL_DESCRIPTION =
  "Reken uw gevelvlakken om en bestel panelen plus hulpstukken in dezelfde kleur. Breedte en hoogte per vlak, ook een puntgevel. Prijs per lengte incl. btw.";

export const GEVEL_LEAD =
  "Een gevel is zelden één vlak. Kies het paneel en de kleur, vul per vlak de maten in en u ziet hoeveel lengtes en hulpstukken erbij horen. Elk artikel met foto, de prijs per hele lengte incl. btw.";

export const GEVEL_FACTS = [
  { title: "Meerdere vlakken", text: "Rechthoek of puntgevel, en nog een vlak erbij." },
  { title: "Zelfde kleur", text: "Panelen en hulpstukken van het paneel dat u kiest." },
  { title: "Hele lengte", text: "De prijs is de variantprijs incl. btw, geen prijs per meter." },
] as const;

export const GEVEL_STEPS = [
  { id: 1, label: "Paneel", title: "Kies paneel en kleur" },
  { id: 2, label: "Vlakken", title: "Vul de vlakken in" },
  { id: 3, label: "Profielen", title: "Bekijk de hulpstukken" },
  { id: 4, label: "Overzicht", title: "Zet alles in de winkelwagen" },
] as const;

export const PANEL_PLACE =
  "Aantal lengtes per vlak: netto m² plus snijverlies, gedeeld door wat één lengte dekt. De dekking volgt uit de werkende breedte en de gekozen lengte.";

export const ROLE_PLACE: Record<AccessoryRole, string> = {
  begin: "Beginprofiel langs de onderkant van elk vlak. Bij een puntgevel is dat de basis.",
  eind: "Eindprofiel langs de bovenkant van een rechthoek, of langs de twee schuine kanten van een puntgevel. De helft van de rand rond ramen en deuren komt hierbij.",
  hoek: "Hoekprofiel over de uitwendige hoeken, maal de hoogte. Een puntgevel start op 0 staande hoeken, omdat de schuine kanten in het eindprofiel zitten.",
  sluit:
    "Sluitprofiel of sluitstuk voor inwendige hoeken, de andere helft van de rand rond openingen, en de naden als het artikel per stuk gaat.",
  schroef: "Schroeven volgens het aantal per m² van deze lijn. De dozen rekenen we over alle vlakken samen.",
  reiniger: "Reiniger over de bestelde m² van alle vlakken samen, minstens één verpakking.",
};

export const GEVEL_TIPS = {
  paneel: "De foto hoort bij dit artikel. Twijfelt u over de kleur, vraag dan eerst een staal aan.",
  vlakken:
    "Meet de buitenmaat. Een schuine gevel deelt u in een rechthoek en een puntgevel. Ramen en deuren vult u in als m². De omtrek rekenen we als ramen van hooguit 1,2 m².",
  profielen: "Liever een lengte te veel dan een gevel die stilvalt. U wijzigt het aantal in het overzicht.",
  overzicht: "Staat een artikel al in de winkelwagen, dan zet je het aantal op dit aantal.",
} as const;

export const GEVEL_FAQ: readonly { q: string; a: string }[] = [
  {
    q: "Hoe meet ik een gevel met meer dan één vlak?",
    a: "Meet elk vlak apart: de breedte en de hoogte in meters, aan de buitenkant. Een voorgevel met een punt telt u als twee vlakken. Eerst de rechthoek tot de goot, daarna de driehoek tot de nok. Ramen en deuren vult u per vlak in als vierkante meters die eraf gaan.",
  },
  {
    q: "Wat rekent een puntgevel anders dan een rechthoek?",
    a: "Een rechthoek is breedte maal hoogte. Een puntgevel is dezelfde breedte maal de hoogte tot de nok, gedeeld door twee. Het beginprofiel loopt langs de basis. Het eindprofiel loopt langs de twee schuine kanten. Standaard staan er geen staande buitenhoeken op een puntgevel, want die schuine kanten zitten in het eindprofiel. U kunt de hoeken wijzigen.",
  },
  {
    q: "Zit zaagverlies in het aantal panelen?",
    a: "Ja. Het netto vlak gaat maal het snijverlies van de productlijn, meestal 10%, bij een overige lijn 12%. Het aantal lengtes is dat bestelde oppervlak maal de panelen per m². Die dekking volgt uit de werkende breedte en de gekozen lengte van het artikel. Elk vlak rondt naar boven af. Reststukken deelt de berekening niet tussen vlakken.",
  },
  {
    q: "Welke hulpstukken komen erbij?",
    a: "Beginprofiel, eindprofiel, hoekprofiel, sluitprofiel, schroeven en reiniger, in hetzelfde merk en dezelfde kleur als het paneel, als dat artikel in de shop staat. Schroeven en reiniger rekenen we over alle vlakken samen. Bij elk profiel staat waar het zit.",
  },
  {
    q: "Is de prijs dezelfde als in de winkel?",
    a: "Ja. U ziet de prijs van één hele lengte of één stuk, inclusief btw. Dat is de variantprijs, geen prijs per meter. U past het aantal aan voor u alles in de winkelwagen zet.",
  },
  {
    q: "Kan ik de kleur eerst zien?",
    a: "Ja. Vraag gratis kleurstalen aan. U krijgt ze binnen een paar werkdagen in de brievenbus en legt ze tegen de eigen gevel in daglicht.",
  },
  {
    q: "Kan ik de gevel laten monteren?",
    a: "Ja. Na het berekenen vraagt u een montage-offerte aan, of u kiest in de winkelwagen voor zelf monteren of een offerte. De montage zit niet in de materiaalprijs.",
  },
  {
    q: "Wat als een profiel in deze kleur ontbreekt?",
    a: `Dan staat dat bij het artikel. U bestelt alleen wat er is. Twijfelt u over een lastige vorm, bel ${site.phone} of ${site.mobileDisplay}.`,
  },
];

export const CART_COMPLETE_TEXT =
  "Hulpstukken in de kleur van het paneel. Vul uw vlakken in, dan rekenen we de profielen uit die erbij horen.";

export const CART_COMPLETE_BUTTON = "Bereken uw complete gevel";
