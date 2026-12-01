/**
 * Werkgebied montage: ongeveer 60 minuten rijden vanaf Utrecht.
 * Alleen de vier cijfers van de postcode tellen. Letters mogen mee, maar
 * veranderen de uitkomst niet.
 *
 * Ruben past de reeksen hier aan. Geen API en geen sleutel.
 * De banden staan ook in de README, onder Montage en postcode.
 *
 * Grofweg erin: Utrecht en de directe omgeving, Gelderland west tot de
 * rand van Arnhem en Nijmegen, Noord-Holland tot Amsterdam, Haarlem en
 * Hilversum (Alkmaar en noordelijker niet), Zuid-Holland tot Den Haag,
 * Rotterdam en Dordrecht, Noord-Brabant noord tot 's-Hertogenbosch,
 * Tilburg-Noord en de plaatsen ten noorden van Breda, Flevoland Almere
 * en Lelystad.
 *
 * Bewust erbuiten: Alkmaar (1800), Apeldoorn (7300), Breda (4800),
 * Eindhoven (5600), Tilburg-Zuid (5000-5037), de Achterhoek en Limburg.
 */

export type MontagePostcodeRange = {
  from: number;
  to: number;
  area: string;
};

export const montagePostcodeRanges: readonly MontagePostcodeRange[] = [
  { from: 1011, to: 1109, area: "Amsterdam" },
  { from: 1110, to: 1115, area: "Diemen" },
  { from: 1160, to: 1191, area: "Amstelveen, Badhoevedorp, Ouderkerk" },
  { from: 1211, to: 1276, area: "Hilversum, het Gooi en Huizen" },
  { from: 1300, to: 1363, area: "Almere" },
  { from: 1380, to: 1412, area: "Weesp, Muiden, Bussum en Naarden" },
  { from: 1430, to: 1448, area: "Aalsmeer en Purmerend" },
  { from: 1500, to: 1567, area: "Zaanstad" },
  { from: 2000, to: 2065, area: "Haarlem en Bloemendaal" },
  { from: 2100, to: 2106, area: "Heemstede" },
  { from: 2130, to: 2182, area: "Haarlemmermeer, Lisse en Hillegom" },
  { from: 2200, to: 2396, area: "Leiden, Katwijk, Alphen en de Rijnstreek" },
  { from: 2400, to: 2421, area: "Alphen aan den Rijn en Bodegraven" },
  { from: 2460, to: 2597, area: "Den Haag, Zoetermeer-west, Wassenaar" },
  { from: 2600, to: 2740, area: "Delft, Pijnacker en Zoetermeer" },
  { from: 2800, to: 3089, area: "Gouda, Capelle en Rotterdam" },
  { from: 3110, to: 3162, area: "Schiedam, Vlaardingen en Maassluis" },
  { from: 3300, to: 3381, area: "Dordrecht, Zwijndrecht en Sliedrecht" },
  { from: 3401, to: 3481, area: "Nieuwegein, Houten, Woerden en De Meern" },
  { from: 3511, to: 3648, area: "Utrecht, Maarssen en Breukelen" },
  { from: 3700, to: 3769, area: "Zeist, De Bilt, Baarn en Soest" },
  { from: 3770, to: 3785, area: "Barneveld en Voorthuizen" },
  { from: 3800, to: 3836, area: "Amersfoort en Leusden" },
  { from: 3840, to: 3899, area: "Nijkerk, Harderwijk, Putten en Zeewolde" },
  { from: 3900, to: 3999, area: "Veenendaal, Doorn en Houten" },
  { from: 4000, to: 4064, area: "Tiel en de Betuwe" },
  { from: 4100, to: 4241, area: "Culemborg, Geldermalsen, Leerdam, Gorinchem en Meerkerk" },
  { from: 4900, to: 4944, area: "Oosterhout, Made en Raamsdonksveer" },
  { from: 5038, to: 5049, area: "Tilburg-Noord" },
  { from: 5056, to: 5057, area: "Berkel-Enschot" },
  { from: 5070, to: 5071, area: "Udenhout" },
  { from: 5100, to: 5107, area: "Dongen" },
  { from: 5120, to: 5126, area: "Rijen en Gilze" },
  { from: 5140, to: 5176, area: "Waalwijk, Kaatsheuvel en Loon op Zand" },
  { from: 5200, to: 5298, area: "'s-Hertogenbosch, Vught en Boxtel" },
  { from: 5300, to: 5335, area: "Zaltbommel en Hedel" },
  { from: 5340, to: 5406, area: "Oss, Heesch en Uden" },
  { from: 5460, to: 5483, area: "Veghel en Schijndel" },
  { from: 6500, to: 6564, area: "Nijmegen, Weurt en Groesbeek" },
  { from: 6600, to: 6605, area: "Wijchen" },
  { from: 6640, to: 6678, area: "Beuningen, Elst en Zetten" },
  { from: 6700, to: 6741, area: "Wageningen, Ede en Bennekom" },
  { from: 6800, to: 6883, area: "Arnhem, Oosterbeek en Velp" },
  { from: 6920, to: 6932, area: "Duiven en Westervoort" },
  { from: 8200, to: 8245, area: "Lelystad" },
];

const POSTCODE = /^\s*(\d{4})\s*([A-Za-z]{2})?\s*$/;

export function formatNlPostcode(value: string) {
  const match = value.trim().match(POSTCODE);
  if (!match) return null;
  const digits = Number(match[1]);
  if (digits < 1000 || digits > 9999) return null;
  const letters = match[2]?.toUpperCase();
  return { digits, label: letters ? `${match[1]} ${letters}` : match[1] };
}

export type MontagePostcodeResult = "unknown" | "invalid" | "inside" | "outside";

export function montagePostcodeResult(value: string): MontagePostcodeResult {
  if (!value.trim()) return "unknown";
  const parsed = formatNlPostcode(value);
  if (!parsed) return "invalid";
  const hit = montagePostcodeRanges.some((range) => parsed.digits >= range.from && parsed.digits <= range.to);
  return hit ? "inside" : "outside";
}
