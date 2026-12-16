import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/legal/prose";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `Privacyverklaring van ${site.company}, handelend onder de naam Kunststof-gevel.nl.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      kicker="Privacy"
      title="Privacyverklaring"
      intro="Versie 16 december 2026. Wij passen deze verklaring aan als onze verwerkingen veranderen. De datum bovenaan laat zien welke versie geldt."
    >
      <section>
        <h2>Wie wij zijn</h2>
        <p className="mt-3">
          Pouw Online Group B.V., handelend onder de naam Kunststof-gevel.nl, is verantwoordelijk voor de verwerking van
          uw persoonsgegevens. {site.officeAddress} · KvK {site.kvk} · btw {site.btw} ·{" "}
          <a href={site.emailHref}>{site.email}</a> · <a href={site.phoneHref}>{site.phone}</a>. Showroom, afhaalpunt en
          retouradres (alleen op afspraak): {site.address}. Vragen over privacy: <a href={site.emailHref}>{site.email}</a>.
        </p>
      </section>
      <section>
        <h2>Waarvoor wij uw gegevens gebruiken, en op welke grondslag</h2>
        <table className="mt-3">
          <thead>
            <tr>
              <th>Doel</th>
              <th>Gegevens</th>
              <th>Grondslag (AVG art. 6)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Offerte, bestelling, levering, montage, betaling, retour, klachten en garantie</td>
              <td>Naam, adres, e-mail, telefoon, bestel- en betaalgegevens, foto&apos;s en correspondentie</td>
              <td>Uitvoering van de overeenkomst of een stap op uw verzoek (b)</td>
            </tr>
            <tr>
              <td>Administratie en fiscale bewaarplicht</td>
              <td>Factuur- en betaalgegevens</td>
              <td>Wettelijke verplichting (c)</td>
            </tr>
            <tr>
              <td>Reviewverzoek na levering (WebwinkelKeur en Google)</td>
              <td>Naam, e-mail, ordernummer</td>
              <td>Gerechtvaardigd belang (f): klantervaringen verzamelen en tonen. U kunt elk verzoek weigeren en u afmelden</td>
            </tr>
            <tr>
              <td>Nieuwsbrief</td>
              <td>E-mail, naam, klikgedrag in de nieuwsbrief</td>
              <td>Toestemming (a), of bij klanten: gerechtvaardigd belang (f) met de soft opt-in van art. 11.7 lid 3 Telecommunicatiewet (alleen over eigen vergelijkbare producten, met een afmeldlink in elke mail)</td>
            </tr>
            <tr>
              <td>Statistiek en advertentiemeting (Google Analytics 4, Google Ads, Google Tag Manager, Consent Mode v2), inclusief gehashte e-mail of telefoon bij een aanvraag of bestelling</td>
              <td>Cookie- en apparaat-ID&apos;s, IP-adres (ingekort), klikcode, pagina&apos;s, conversies</td>
              <td>Toestemming (a) via de cookiebanner (art. 11.7a Telecommunicatiewet). Zonder toestemming geen meetcookies en geen doorsturen</td>
            </tr>
            <tr>
              <td>Beveiliging en misbruik voorkomen</td>
              <td>IP-adres, logs</td>
              <td>Gerechtvaardigd belang (f)</td>
            </tr>
          </tbody>
        </table>
      </section>
      <section>
        <h2>Met wie wij gegevens delen</h2>
        <p className="mt-3">
          Wij verkopen geen gegevens. Wij delen gegevens alleen met partijen die nodig zijn voor bovenstaande doelen. Met
          verwerkers hebben wij een verwerkersovereenkomst.
        </p>
        <table className="mt-3">
          <thead>
            <tr>
              <th>Partij</th>
              <th>Rol</th>
              <th>Waarvoor</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Shopify (deze site) / WooCommerce en Yourhosting (huidige site)</td>
              <td>Verwerker</td>
              <td>Webwinkel, hosting, e-mail</td>
            </tr>
            <tr>
              <td>Render</td>
              <td>Verwerker</td>
              <td>Hosting van de website</td>
            </tr>
            <tr>
              <td>Mollie / Shopify Payments</td>
              <td>Verwerker of zelfstandig verantwoordelijke</td>
              <td>Betalingen</td>
            </tr>
            <tr>
              <td>Billie (via Mollie, alleen zakelijke klanten)</td>
              <td>Zelfstandig verantwoordelijke</td>
              <td>Betalen op rekening, inclusief kredietcheck van het bedrijf</td>
            </tr>
            <tr>
              <td>Moneybird</td>
              <td>Verwerker</td>
              <td>Offertes, facturen, boekhouding</td>
            </tr>
            <tr>
              <td>ActiveCampaign (of het mailtool dat wij gebruiken)</td>
              <td>Verwerker</td>
              <td>Nieuwsbrief en verwerking van aanvragen</td>
            </tr>
            <tr>
              <td>WebwinkelKeur</td>
              <td>Verwerker of zelfstandig verantwoordelijke</td>
              <td>Reviewuitnodigingen, keurmerk en geschillenbemiddeling</td>
            </tr>
            <tr>
              <td>Google (Analytics, Ads, Tag Manager, Google Bedrijfsprofiel/reviews)</td>
              <td>Verwerker of zelfstandig verantwoordelijke</td>
              <td>Statistiek, advertentiemeting, reviews</td>
            </tr>
            <tr>
              <td>PostNL, DHL en andere vervoerders</td>
              <td>Zelfstandig verantwoordelijke</td>
              <td>Bezorging en ophalen van retouren</td>
            </tr>
            <tr>
              <td>Belastingdienst, accountant</td>
              <td>Wettelijke plicht</td>
              <td>Administratie</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-3">
          <strong>Buiten de EER.</strong> Google, ActiveCampaign, Shopify en Render kunnen gegevens verwerken in de
          Verenigde Staten. Die doorgifte gebeurt op basis van het EU-VS Data Privacy Framework (als de partij daarbij is
          aangesloten) of de standaardcontractbepalingen van de Europese Commissie.
        </p>
      </section>
      <section>
        <h2>Hoe lang wij gegevens bewaren</h2>
        <table className="mt-3">
          <thead>
            <tr>
              <th>Gegevens</th>
              <th>Bewaartermijn</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Facturen, bestellingen en betaalgegevens</td>
              <td>7 jaar (fiscale bewaarplicht, art. 52 AWR en art. 2:10 BW)</td>
            </tr>
            <tr>
              <td>Offerteaanvragen zonder opdracht</td>
              <td>12 maanden na het laatste contact</td>
            </tr>
            <tr>
              <td>Klachten, garantie en montagedossier</td>
              <td>2 jaar na het einde van de garantie (de wettelijke verjaringstermijn voor klachten, art. 7:23 lid 2 BW)</td>
            </tr>
            <tr>
              <td>Nieuwsbrief</td>
              <td>Tot u zich afmeldt. Daarna bewaren wij alleen uw e-mailadres op een afmeldlijst, zodat u geen mail meer krijgt</td>
            </tr>
            <tr>
              <td>Reviewverzoek</td>
              <td>Eenmalig per bestelling; WebwinkelKeur en Google bewaren een geplaatste review volgens hun eigen beleid</td>
            </tr>
            <tr>
              <td>Google Analytics 4</td>
              <td>14 maanden (instelling in GA4)</td>
            </tr>
            <tr>
              <td>Eigen meetcookie</td>
              <td>Circa 90 dagen (zie Cookies)</td>
            </tr>
          </tbody>
        </table>
      </section>
      <section>
        <h2>Cookies</h2>
        <p className="mt-3">
          De winkelwagen en een eventueel account staan in uw browser. Op kunststof-gevel.nl laadt de browser Google Tag
          Manager (GTM-N3DQ6G5). Cookies voor statistiek en advertenties blijven uit tot u accepteert, en ook als u
          weigert. Op een onrender.com-adres laden we die container niet. Weigeren is even makkelijk als accepteren.
        </p>
        <p className="mt-3">
          De keuze incl. of excl. btw bewaren we een jaar in een functionele cookie en in deze browser, zodat de volgende
          pagina dezelfde prijzen toont. Daar zit geen account of meting in. De configurator zet een functionele cookie
          van zeven dagen. Daarin staat alleen een willekeurig kenmerk, zodat dezelfde browser in die week één keer
          meetelt in het aantal calculaties. We bewaren een hash van dat kenmerk zeven dagen. Er staat geen naam, adres
          of e-mail bij.
        </p>
        <p className="mt-3">
          Kiest u in de cookiebanner voor accepteren, dan zetten we een eigen cookie voor ongeveer negentig dagen.
          Daarin staat een willekeurig kenmerk van deze browser en, als u via een advertentie binnenkwam, de klikcode uit
          het adres. Onze server kan daarna een gebeurtenis doorsturen, zoals een geopende configurator, een verstuurde
          offerte, een staalaanvraag of een bestelling. Bij een aanvraag of bestelling gaat een gehasht e-mailadres of
          telefoonnummer mee, zodat Google de klik aan de inzending kan koppelen. Dat gebeurt alleen met toestemming
          (Consent Mode v2). Weigeren betekent: geen meetcookie en geen doorstuur. Tot u kiest, blijft een klikcode
          alleen in dit tabblad en gaat die niet naar Google. De site werkt zonder toestemming.
        </p>
        <p className="mt-3">
          U wijzigt de keuze later via <Link href="#cookie-instellingen">Cookie-instellingen</Link> onderaan de site.
        </p>
      </section>
      <section>
        <h2>Uw rechten</h2>
        <p className="mt-3">
          U hebt recht op inzage, correctie, verwijdering, beperking van de verwerking, overdraagbaarheid van uw gegevens
          en bezwaar tegen verwerking op basis van gerechtvaardigd belang. Tegen gebruik voor direct marketing
          (nieuwsbrief, reviewverzoek) kunt u altijd bezwaar maken; dan stoppen wij daarmee. Toestemming kunt u op elk
          moment intrekken, bijvoorbeeld via de cookie-instellingen onderaan de site of de afmeldlink in de nieuwsbrief.
          Stuur uw verzoek naar <a href={site.emailHref}>{site.email}</a>. Wij reageren binnen een maand. U kunt ook een
          klacht indienen bij de Autoriteit Persoonsgegevens (autoriteitpersoonsgegevens.nl).
        </p>
      </section>
      <section>
        <h2>Wijzigingen</h2>
        <p className="mt-3">
          Versie 16 december 2026. Wij passen deze verklaring aan als onze verwerkingen veranderen. De datum bovenaan
          laat zien welke versie geldt.
        </p>
      </section>
    </LegalPage>
  );
}
