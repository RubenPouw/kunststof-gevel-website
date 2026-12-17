import Link from "next/link";

const consumerPdf = "/downloads/algemene-voorwaarden-consument-kunststof-gevel-2026-12-14.pdf";
const businessPdf = "/downloads/algemene-voorwaarden-zakelijk-kunststof-gevel-2026-12-14.pdf";

export function TermsCheckbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="mt-4 grid gap-2 text-[14px] leading-snug">
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          name="terms"
          value="ja"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-1"
        />
        <span>
          Ik heb de <Link href="/algemene-voorwaarden">algemene voorwaarden</Link> gelezen en ga akkoord. Ik weet dat ik
          14 dagen bedenktijd heb (zie <Link href="/herroepingsrecht">herroepingsrecht</Link>), behalve bij producten die
          op mijn maat zijn gezaagd of gemaakt.{" "}
          <a href={consumerPdf}>Download de voorwaarden als pdf</a>.
        </span>
      </label>
      <p>
        Zakelijk bestellen? Dan gelden onze{" "}
        <Link href="/algemene-voorwaarden-zakelijk">algemene voorwaarden voor zakelijke klanten</Link>.{" "}
        <a href={businessPdf}>Download als pdf</a>.
      </p>
    </div>
  );
}

export function CartPromise() {
  return (
    <p className="mt-4 text-[14px] leading-snug">
      Prijzen zijn totaalprijzen per productlengte (meestal 6 meter), inclusief btw. U betaalt vooraf; wij verzenden na
      ontvangst van uw betaling. Levering van producten op voorraad binnen 3 werkdagen na betaling, kozijnen binnen 4
      weken. Verzendkosten staan in de checkout. Liever 50% vooruit en het restant bij aflevering? Neem vóór uw
      bestelling contact op via <a href="mailto:info@pouwonlinegroup.com">info@pouwonlinegroup.com</a>.
    </p>
  );
}

export function PrivacyAfterOrder() {
  return (
    <p className="mt-3 text-[13px] leading-snug text-kg-text-2">
      Wij gebruiken uw gegevens om uw bestelling uit te voeren en om u na levering om een review te vragen. Lees onze{" "}
      <Link href="/privacy">privacyverklaring</Link>.
    </p>
  );
}

export function NewsletterOptOut() {
  return (
    <label className="mt-3 flex items-start gap-3 text-[14px] leading-snug">
      <input type="checkbox" name="newsletterOptOut" value="ja" className="mt-1" />
      <span>
        Ik wil geen nieuwsbrief ontvangen. (Als klant sturen wij u anders af en toe onze nieuwsbrief over vergelijkbare
        producten. Afmelden kan altijd via de link in elke mail.)
      </span>
    </label>
  );
}

export function NewsletterOptIn() {
  return (
    <label className="mt-3 flex items-start gap-3 text-[14px] leading-snug">
      <input type="checkbox" name="newsletter" value="ja" className="mt-1" />
      <span>Ja, stuur mij ook de nieuwsbrief.</span>
    </label>
  );
}

export function MaterialRequestNotice() {
  return (
    <p className="text-[13px] leading-snug text-[var(--color-text-muted)]">
      Door deze aanvraag te versturen vraagt u een vrijblijvende offerte aan. Op een offerte en overeenkomst zijn onze{" "}
      <Link href="/algemene-voorwaarden">algemene voorwaarden</Link> van toepassing (zakelijk:{" "}
      <Link href="/algemene-voorwaarden-zakelijk">algemene voorwaarden zakelijke klanten</Link>).{" "}
      <a href={consumerPdf}>Download als pdf</a>. Wij gebruiken uw gegevens voor deze aanvraag, zie onze{" "}
      <Link href="/privacy">privacyverklaring</Link>.
    </p>
  );
}

export function MontageRequestNotice() {
  return (
    <p className="text-[13px] leading-snug text-[var(--color-text-muted)]">
      U vraagt een offerte aan voor montage. In de offerte staan de prijs, de planning, uw bedenktijd van 14 dagen en
      onze <Link href="/algemene-voorwaarden">algemene voorwaarden</Link> (ook als pdf bijgevoegd). Wij gebruiken uw
      gegevens voor deze aanvraag, zie onze <Link href="/privacy">privacyverklaring</Link>.
    </p>
  );
}

export function BillieNotice() {
  return (
    <p className="text-[13px] leading-snug text-kg-text-2">
      Op rekening betalen voor zakelijke klanten via Billie. U betaalt aan Billie volgens de voorwaarden van Billie;
      voor ons geldt uw bestelling als vooruitbetaald (artikel B1.3 van de{" "}
      <Link href="/algemene-voorwaarden-zakelijk#deel-b">zakelijke voorwaarden</Link>).
    </p>
  );
}
