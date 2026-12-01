import Image from "next/image";
import Link from "next/link";

import { ReviewStars } from "@/components/reviews/stars";
import { archiveCards, variantMetadata, type ArchiveCard } from "@/components/projects/variants/catalog";
import { MontagePanel } from "@/components/projects/variants/montage-panel";
import { PreviewBar } from "@/components/projects/variants/preview-bar";
import { aannemerGoogleReview, montageGoogleReview } from "@/data/sourced-google-reviews";
import { site } from "@/lib/site";

export const metadata = variantMetadata("Projecten voorbeeld, verhaal", "/projecten/variant-c");

const faqs = [
  {
    q: "Monteren jullie de gevel?",
    a: "Ja. Cavemen monteert gevelbekleding en kozijnen. U vraagt dat via het formulier op deze pagina. U kunt het vinkje uitzetten als u alleen materiaal wilt.",
  },
  {
    q: "Moet ik zelf meten?",
    a: "U meet zelf met de meetinstructie. Inmeten ter plaatse is geen belofte. Foto's van de huidige situatie helpen bij de offerte.",
  },
  {
    q: "Waar werken jullie?",
    a: "De showroom staat in Hedel en is alleen op afspraak. Levering gaat door Nederland. In dit archief staat één plafondproject in België. De andere foto's noemen geen plaats.",
  },
  {
    q: "Welke merken zitten in deze projecten?",
    a: "Keralit, VinyPlus en Kerrafront. Eurotexx voeren wij ook. Daar is nog geen projectfoto van in dit archief.",
  },
  {
    q: "Wat staat er op de offerte?",
    a: "Materiaal, en montage als u dat aanvinkt. De prijs is voor uw situatie, incl. btw. Wij doen ons best binnen 24 uur te reageren.",
  },
] as const;

export default function ProjectenVariantC() {
  const cards = archiveCards();
  const known = cards.filter((card) => card.regionKnown);
  const unknown = cards.filter((card) => !card.regionKnown);
  const [lead, ...stories] = cards;

  return (
    <div className="pb-24">
      <PreviewBar current="c" />
      <header className="container-kg max-w-3xl pt-10 sm:pt-16">
        <p className="kicker">Archief</p>
        <h1 className="mt-3 text-[40px] leading-[1.02] font-bold tracking-[-0.045em] sm:text-[60px]">
          Gevels, na de montage.
        </h1>
        <p className="mt-6 text-[18px] leading-relaxed text-kg-text-2">
          Korte verhalen bij foto&apos;s uit eigen werk. Waar een klantcitaat of een plaats ontbreekt, staat dat erbij.
          Onderaan vraagt u de montage aan.
        </p>
      </header>

      {lead ? (
        <div className="container-kg pt-10 sm:pt-14">
          <Story card={lead} lead />
        </div>
      ) : null}

      <div className="container-kg grid gap-20 pt-16 sm:pt-24">
        {stories.map((card, index) => (
          <Story key={card.slug} card={card} flip={index % 2 === 1} />
        ))}
      </div>

      <section className="mt-20 bg-kg-navy text-kg-kalk sm:mt-28" aria-labelledby="reviews-titel">
        <div className="container-kg grid gap-12 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <Quote
            id="reviews-titel"
            heading="Wat een klant schreef"
            text={montageGoogleReview.text}
            author={montageGoogleReview.author}
            note="Google, 5 sterren. Deze review hoort bij het bedrijf, niet bij één project hierboven."
            href={montageGoogleReview.sourceUrl}
          />
          <Quote
            text={aannemerGoogleReview.text}
            author={`${aannemerGoogleReview.author}, ${aannemerGoogleReview.company}`}
            note="Google, 5 sterren. De review gaat over levering bij een dakverhoging in Amstelveen. Die klus staat niet als foto in dit archief."
            href={aannemerGoogleReview.sourceUrl}
          />
        </div>
      </section>

      <section className="container-kg pt-16 sm:pt-24" aria-labelledby="regio-titel">
        <h2 id="regio-titel">Plaatsen in het archief</h2>
        <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-kg-text-2">
          Geen kaart met verzonnen steden. Alleen de plaats die bij een foto staat.
        </p>
        <div className="mt-8 grid lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          <div className="bg-kg-navy p-8 text-kg-kalk">
            <p className="font-mono text-[13px]">Bekend</p>
            <p className="mt-4 text-[44px] leading-none font-bold tracking-[-0.04em] text-white">België</p>
            <ul className="mt-6 grid gap-3 text-[15px] leading-snug">
              {known.map((card) => (
                <li key={card.slug}>
                  <Link href={card.href} className="text-kg-kalk no-underline hover:underline">
                    {card.rowTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-kg-kalk p-8">
            <p className="font-mono text-[13px] text-kg-text-2">Plaats niet bij de foto</p>
            <p className="mt-4 font-mono text-[32px] leading-none text-kg-navy">{unknown.length}</p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {unknown.map((card) => (
                <li key={card.slug}>
                  <Link href={card.href} className="text-[15px]">
                    {card.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container-kg max-w-3xl pt-16 sm:pt-24" aria-labelledby="faq-titel">
        <h2 id="faq-titel">Vragen over montage</h2>
        <div className="mt-6 border-t border-kg-navy">
          {faqs.map((faq) => (
            <details key={faq.q} className="group border-b border-kg-lijn">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
                {faq.q}
                <span className="font-mono text-[18px] text-kg-text-2 group-open:hidden" aria-hidden>
                  +
                </span>
                <span className="hidden font-mono text-[18px] text-kg-text-2 group-open:inline" aria-hidden>
                  x
                </span>
              </summary>
              <p className="pb-5 text-[16px] leading-relaxed text-kg-text-2">{faq.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-[15px]">
          Showroom: <Link href="/showroom">{site.address}</Link>, alleen op afspraak. Bellen:{" "}
          <a href={site.phoneHref}>{site.phone}</a>.
        </p>
      </section>

      <section className="container-kg max-w-3xl pt-16 sm:pt-24">
        <MontagePanel idPrefix="variant-c" heading="Vraag de montage aan" />
      </section>
    </div>
  );
}

function Story({ card, lead = false, flip = false }: { card: ArchiveCard; lead?: boolean; flip?: boolean }) {
  const photo = card.photos[0];
  return (
    <article className={lead ? "grid items-end gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:gap-14" : "grid items-start gap-8 lg:grid-cols-2 lg:gap-14"}>
      <Link
        href={card.href}
        className={flip ? "block no-underline hover:no-underline lg:order-2" : "block no-underline hover:no-underline"}
      >
        <span className={lead ? "relative block aspect-[16/10] overflow-hidden bg-kg-kalk bevel-24" : "relative block aspect-[4/3] overflow-hidden bg-kg-kalk bevel-16"}>
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            priority={lead}
            sizes={lead ? "(min-width: 1024px) 62vw, 100vw" : "(min-width: 1024px) 46vw, 100vw"}
            className="object-cover"
            style={{ objectPosition: photo.position }}
          />
        </span>
      </Link>
      <div>
        <p className="font-mono text-[13px] text-kg-text-2">
          {card.dateLabel} · {card.brand} · {card.color}
        </p>
        <h2 className="mt-3 text-[28px] leading-snug font-bold tracking-[-0.03em] sm:text-[32px]">
          <Link href={card.href} className="text-inherit no-underline hover:underline">
            {card.rowTitle}
          </Link>
        </h2>
        <div className="mt-4 grid gap-4 text-[16px] leading-relaxed text-kg-text-2">
          {card.paragraphs.slice(0, lead ? 2 : 1).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[13px] text-kg-text-2">
          {card.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <p className="mt-4 border border-dashed border-kg-lijn bg-kg-kalk px-4 py-3 font-mono text-[13px] leading-relaxed text-kg-text-2">
          Klantcitaat: nog niet vastgelegd bij dit project.
        </p>
        <p className="mt-4 text-[15px]">
          <Link href={card.href}>Lees het project</Link>
          {" · "}
          <Link href={card.articleHref}>{card.articleLabel}</Link>
        </p>
      </div>
    </article>
  );
}

function Quote({
  id,
  heading,
  text,
  author,
  note,
  href,
}: {
  id?: string;
  heading?: string;
  text: string;
  author: string;
  note: string;
  href: string;
}) {
  return (
    <figure>
      {heading ? (
        <h2 id={id} className="text-white">
          {heading}
        </h2>
      ) : (
        <p className="font-mono text-[13px] text-kg-kalk">Ook een review, over levering</p>
      )}
      <div className="mt-4">
        <ReviewStars rating={5} tone="signal" size={16} label="5 van 5" />
      </div>
      <blockquote className="mt-4 text-[17px] leading-relaxed text-white">{text}</blockquote>
      <figcaption className="mt-5">
        <p className="font-mono text-[13px] text-kg-kalk">{author}</p>
        <p className="mt-2 text-[14px] leading-relaxed text-kg-kalk">{note}</p>
        <p className="mt-2 text-[14px]">
          <a href={href} className="text-kg-signal no-underline hover:underline">
            Bron bekijken
          </a>
        </p>
      </figcaption>
    </figure>
  );
}
