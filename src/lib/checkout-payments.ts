/**
 * Labels zoals ze op 1 december 2026 op de kassa van https://www.kunststof-gevel.nl/kassa/ stonden.
 * Alleen gelezen, met een artikel in de winkelwagen. Niets ingevuld en niets besteld.
 * De marketingpagina /betaalmethodes/ noemt meer methodes. Die staan niet op de kassa en doen hier niet mee.
 */
export const liveCheckoutPaymentMethods = [
  "iDEAL | Wero",
  "Belfius Pay Button",
  "PayPal",
  "KBC/CBC-Betaalknop",
  "Bancontact",
  "Kaart",
  "Zakelijk op rekening kopen - Billie",
  "Apple Pay",
] as const;

export function safePaymentLine(methods: readonly string[] = liveCheckoutPaymentMethods) {
  if (methods.length === 0) return "Veilig betalen in de checkout";
  if (methods.length === 1) return `Veilig betalen met ${methods[0]}`;
  return `Veilig betalen met ${methods.slice(0, -1).join(", ")} en ${methods[methods.length - 1]}`;
}

export function cartAssuranceLines(montageAan = true) {
  return [
    "Binnen 1 werkdag mailen we u de levertijd",
    safePaymentLine(),
    ...(montageAan ? ["Montageprijs apart en vrijblijvend"] : []),
  ];
}
