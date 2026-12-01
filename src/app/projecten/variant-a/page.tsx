import Image from "next/image";
import Link from "next/link";

import { BeforeAfter } from "@/components/projects/variants/before-after";
import {
  archiveBrands,
  archiveCards,
  archiveRegions,
  archiveUses,
  variantMetadata,
} from "@/components/projects/variants/catalog";
import { MontagePanel } from "@/components/projects/variants/montage-panel";
import { PreviewBar } from "@/components/projects/variants/preview-bar";
import { ProjectArchive } from "@/components/projects/variants/project-archive";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = variantMetadata("Projecten voorbeeld, foto", "/projecten/variant-a");

export default function ProjectenVariantA() {
  const cards = archiveCards();
  const hero = cards.find((card) => card.slug === "kerrafront-chalet") ?? cards[0];
  const compare = cards.find((card) => card.slug === "vinyplus-quattro-uitbouw") ?? hero;
  const photo = hero.photos[0];

  return (
    <div className="pb-24">
      <PreviewBar current="a" />
      <section className="bg-kg-navy text-kg-kalk">
        <div className="container-kg grid lg:min-h-[640px] lg:grid-cols-2">
          <div className="flex flex-col justify-end py-10 lg:py-16 lg:pr-14">
            <p className="font-mono text-[13px] text-kg-kalk">Projecten · montage</p>
            <h1 className="mt-4 max-w-xl text-[40px] leading-[1.02] font-bold tracking-[-0.045em] text-white sm:text-[56px]">
              Het na-beeld van een kunststof gevel.
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-kg-kalk">
              Afgeronde projecten in Keralit, VinyPlus en Kerrafront. Alleen foto&apos;s uit eigen werk. Vraag daarna
              een montage-offerte aan, of bekijk eerst het paneel.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 pb-2">
              <a href="#offerte" className={cn(buttonVariants({ variant: "signal", size: "lg" }), "no-underline hover:no-underline")}>
                Vraag montage aan
              </a>
              <a href="#archief" className="text-[15px] text-kg-kalk underline underline-offset-4 hover:text-white">
                Bekijk de projecten
              </a>
            </div>
          </div>
          <div className="relative aspect-[4/3] bevel-24 sm:aspect-[16/10] lg:my-8 lg:aspect-auto lg:min-h-full">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
              style={{ objectPosition: photo.position }}
            />
            <p className="absolute bottom-0 left-0 max-w-[16rem] bg-kg-navy px-4 py-3 font-mono text-[13px] leading-snug text-kg-kalk">
              {hero.brand} · {hero.color}
              <span className="mt-1 block text-[15px] text-white">{hero.card}</span>
            </p>
          </div>
        </div>
      </section>

      <section className="container-kg pt-12 sm:pt-16" aria-labelledby="voor-na-titel">
        <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-kg-navy pb-2.5">
          <h2 id="voor-na-titel">Voor en na</h2>
          <p className="font-mono text-[13px] text-kg-text-2">Na-foto echt, voor-foto leeg</p>
        </div>
        <BeforeAfter
          after={compare.photos[0]}
          caption={`${compare.rowTitle}. ${compare.card}`}
        />
        {compare.photos[1] ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-[minmax(0,280px)_minmax(0,1fr)] sm:items-center">
            <div className="relative aspect-[4/3] overflow-hidden bg-kg-kalk bevel-16">
              <Image
                src={compare.photos[1].src}
                alt={compare.photos[1].alt}
                fill
                sizes="280px"
                className="object-cover"
                style={{ objectPosition: compare.photos[1].position }}
              />
            </div>
            <p className="max-w-xl text-[16px] leading-relaxed text-kg-text-2">
              Tweede foto van hetzelfde project, een detail. Geen foto van de situatie ervoor.{" "}
              <Link href={compare.href}>Bekijk dit project</Link>
            </p>
          </div>
        ) : null}
      </section>

      <section id="archief" className="container-kg scroll-mt-[calc(var(--kg-chrome)+16px)] pt-16 sm:pt-20">
        <div className="mb-8 border-b border-kg-navy pb-2.5">
          <h2>Archief</h2>
        </div>
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)] lg:gap-14">
          <div className="order-2 lg:order-1">
            <ProjectArchive
              cards={cards}
              brands={archiveBrands.map((brand) => ({ id: brand.slug, label: brand.label }))}
              uses={archiveUses()}
              regions={archiveRegions}
            />
          </div>
          <MontagePanel
            idPrefix="variant-a"
            heading="Montage-offerte"
            className="order-1 lg:sticky lg:top-[calc(var(--kg-chrome)+16px)] lg:order-2 lg:max-h-[calc(100vh-var(--kg-chrome)-2rem)] lg:overflow-y-auto"
          />
        </div>
      </section>
    </div>
  );
}
