import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { MontagePanel } from "@/components/projects/montage-panel";
import { ProjectCarousel, type ProjectSlide } from "@/components/projects/project-carousel";
import { ProjectThumbGrid, type ProjectThumb } from "@/components/projects/project-thumb-grid";
import { GoogleReviewInline } from "@/components/reviews/google-line";
import { projects, type Project } from "@/data/projects";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kunststofgevel projecten",
  description:
    "Projecten in Keralit, VinyPlus en Kerrafront. Vraag een montage-offerte aan. Showroom in Hedel, alleen op afspraak.",
  alternates: { canonical: "/projecten" },
};

const steps = [
  {
    n: "01",
    title: "Opname",
    text: "U stuurt foto's van de huidige gevel, de maten en de gewenste kleur. Inmeten ter plaatse is geen belofte.",
  },
  {
    n: "02",
    title: "Offerte",
    text: "U ontvangt een offerte voor materiaal, en voor montage als u dat aanvinkt. Prijzen incl. btw. Wij doen ons best binnen 24 uur te reageren.",
  },
  {
    n: "03",
    title: "Montage",
    text: "Cavemen plaatst de bekleding. Zelf monteren blijft mogelijk. U zet het vinkje uit als u alleen materiaal wilt.",
  },
] as const;

function heroThumbs(list: Project[]): ProjectThumb[] {
  return list.slice(0, 6).flatMap((project) => {
    const photo = project.photos[0];
    if (!photo) return [];
    return [
      {
        src: photo.src,
        alt: photo.alt,
        position: photo.position ?? "center",
        href: `/projecten/${project.slug}`,
        title: project.rowTitle,
      },
    ];
  });
}

function slidesFrom(list: Project[]): ProjectSlide[] {
  return list.flatMap((project) =>
    project.photos.map((photo) => ({
      src: photo.src,
      alt: photo.alt,
      position: photo.position ?? "center",
      title: project.rowTitle,
      brand: `${project.brand} · ${project.color}`,
      href: `/projecten/${project.slug}`,
    })),
  );
}

export default function ProjectenPage() {
  const slides = slidesFrom(projects);
  const thumbs = heroThumbs(projects);

  return (
    <div className="pb-24">
      <section className="container-kg pt-8 sm:pt-12">
        <div className="grid items-stretch gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(340px,460px)] lg:grid-rows-[auto_minmax(168px,1fr)_auto] lg:gap-x-14 lg:gap-y-6">
          <div className="order-1 lg:col-start-1 lg:row-start-1 lg:order-none">
            <p className="kicker">Montage door Cavemen</p>
            <h1 className="mt-3 max-w-xl text-[40px] leading-[1.02] font-bold tracking-[-0.045em] sm:text-[56px]">
              Vraag de montage aan bij het werk dat u ziet.
            </h1>
            <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-kg-text-2">
              Stuur de situatie door. Wij rekenen materiaal en montage door. De projecten hieronder komen uit het eigen
              archief.
            </p>
          </div>
          <MontagePanel
            idPrefix="projecten"
            heading="Montage-offerte"
            className="order-3 lg:sticky lg:top-[calc(var(--kg-chrome)+16px)] lg:order-none lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:max-h-[calc(100vh-var(--kg-chrome)-2rem)] lg:overflow-y-auto"
          />
          <div className="order-2 min-h-0 lg:order-none lg:col-start-1 lg:row-start-2 lg:h-full">
            <ProjectThumbGrid photos={thumbs} />
          </div>
          <div className="order-4 lg:order-none lg:col-start-1 lg:row-start-3">
            <ul className="grid gap-px border border-kg-lijn bg-kg-lijn sm:grid-cols-2">
              <li className="bg-white p-4">
                <p className="font-mono text-[13px] text-kg-text-2">Google</p>
                <div className="mt-2">
                  <GoogleReviewInline />
                </div>
              </li>
              <li className="bg-white p-4">
                <p className="font-mono text-[13px] text-kg-text-2">Showroom</p>
                <p className="mt-2 text-[16px] leading-snug font-medium">
                  <Link href="/showroom">Hedel, alleen op afspraak</Link>
                </p>
              </li>
            </ul>
            <p className="mt-5 text-[15px] text-kg-text-2">
              Liever bellen? <a href={site.phoneHref}>{site.phone}</a>
              {" of WhatsApp "}
              <a href={site.whatsapp}>{site.mobileDisplay}</a>.
            </p>
          </div>
        </div>
      </section>

      <div className="pt-14 sm:pt-20">
        <ProjectCarousel slides={slides} />
      </div>

      <section className="mt-14 bg-kg-kalk sm:mt-20" aria-labelledby="stappen-titel">
        <div className="container-kg py-12 sm:py-16">
          <h2 id="stappen-titel">Zo werkt het</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
            {steps.map((step) => (
              <li key={step.n}>
                <p className="font-mono text-[13px] text-kg-text-2">{step.n}</p>
                <h3 className="mt-2 text-[20px] font-medium tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-kg-text-2">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-kg pt-16 sm:pt-20" aria-labelledby="projecten-titel">
        <div className="mb-10 border-b border-kg-navy pb-2.5">
          <h2 id="projecten-titel">Projecten</h2>
        </div>
        <div className="grid gap-16 sm:gap-24">
          {projects.map((project, index) => (
            <ProjectStory key={project.slug} project={project} flip={index % 2 === 1} />
          ))}
        </div>
      </section>
    </div>
  );
}

function ProjectStory({ project, flip }: { project: Project; flip: boolean }) {
  const photo = project.photos[0];
  const dateLabel = new Date(project.date).toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    <article className="grid items-center gap-6 lg:grid-cols-2 lg:gap-14">
      <Link
        href={`/projecten/${project.slug}`}
        className={flip ? "block no-underline hover:no-underline lg:order-2" : "block no-underline hover:no-underline"}
      >
        <span className="relative block h-36 overflow-hidden bg-kg-kalk bevel-16 sm:h-44 lg:h-52">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 1024px) 520px, 100vw"
            className="object-cover"
            style={{ objectPosition: photo.position ?? "center" }}
          />
        </span>
      </Link>
      <div>
        <p className="font-mono text-[13px] text-kg-text-2">
          {dateLabel} · {project.brand} · {project.color}
        </p>
        <h3 className="mt-3 text-[26px] leading-snug font-medium tracking-[-0.03em] sm:text-[28px]">
          <Link href={`/projecten/${project.slug}`} className="text-inherit no-underline hover:underline">
            {project.rowTitle}
          </Link>
        </h3>
        <div className="mt-4 grid gap-4 text-[16px] leading-relaxed text-kg-text-2">
          {project.paragraphs.slice(0, 2).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <p className="mt-5 text-[15px]">
          <Link href={`/projecten/${project.slug}`}>Lees het project</Link>
          {" · "}
          <Link href={project.article.href}>{project.article.label}</Link>
        </p>
      </div>
    </article>
  );
}
