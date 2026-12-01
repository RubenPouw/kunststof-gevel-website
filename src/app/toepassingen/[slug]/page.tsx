import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LengthPrice } from "@/components/catalog/length-price";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { labelForUse, projectShop } from "@/data/project-shop";
import { getToepassing, toepassingen } from "@/data/toepassingen";
import { projects } from "@/data/projects";
import { getCatalog } from "@/lib/catalog";
import { getDefaultVariant } from "@/lib/catalog/helpers";
import { isCladdingPanel } from "@/lib/facade/match";
import { breadcrumbJsonLd } from "@/lib/seo/schema";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return toepassingen.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getToepassing(slug);
  if (!page) return { title: "Toepassingen" };
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/toepassingen/${page.slug}` },
    openGraph: {
      title: page.title,
      description: page.description,
      url: `/toepassingen/${page.slug}`,
      type: "website",
    },
  };
}

export default async function ToepassingPage({ params }: Props) {
  const { slug } = await params;
  const page = getToepassing(slug);
  if (!page) notFound();

  const catalog = await getCatalog();
  const products = catalog.products
    .filter((product) => {
      if (!isCladdingPanel(product)) return false;
      if (!page.brands.includes(product.brandSlug)) return false;
      const dakrand = /dakrand|boeideel/i.test(product.name) || product.category === "dakranden";
      return page.dakrand ? dakrand : !dakrand;
    })
    .slice(0, 6);
  const relatedProjects = projects.filter((project) => projectShop[project.slug]?.toepassing === page.projectUse);
  const toepassingNaam = labelForUse(page.projectUse);

  return (
    <article className="container-kg py-12">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Toepassingen", path: "/toepassingen" },
          { name: page.heading, path: `/toepassingen/${page.slug}` },
        ])}
      />
      <nav aria-label="Kruimelpad" className="font-mono text-[13px] text-kg-text-2">
        <Link href="/" className="no-underline hover:underline">
          Home
        </Link>
        {" / "}
        <Link href="/toepassingen" className="no-underline hover:underline">
          Toepassingen
        </Link>
      </nav>
      <h1 className="mt-6 max-w-[18ch] text-[34px] leading-[1.05] font-medium tracking-[-0.04em] sm:text-[44px]">
        {page.heading}
      </h1>
      <div className="mt-6 max-w-2xl space-y-4 text-[17px] leading-[1.7] text-kg-text-2">
        {page.intro.map((paragraph) => (
          <p key={paragraph.slice(0, 32)}>{paragraph}</p>
        ))}
      </div>

      <section className="mt-12">
        <h2 className="text-[22px] font-medium">Geschikte producten</h2>
        {products.length === 0 ? (
          <p className="mt-3 text-[15px] text-kg-text-2">De catalogus heeft voor deze toepassing nog geen paneel online.</p>
        ) : (
          <ul className="mt-4 divide-y divide-kg-lijn border-y border-kg-lijn">
            {products.map((product) => {
              const variant = getDefaultVariant(product);
              return (
                <li key={product.slug} className="flex flex-wrap items-start justify-between gap-3 py-3">
                  <div>
                    <p className="font-mono text-[13px] text-kg-text-2">{product.brand}</p>
                    <p className="text-[16px] font-medium">
                      <Link href={`/producten/${product.slug}`}>{product.name}</Link>
                    </p>
                  </div>
                  <LengthPrice price={variant.price} length={variant.length} />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-[22px] font-medium">Projecten</h2>
        {relatedProjects.length === 0 ? (
          <p className="mt-3 text-[15px] text-kg-text-2">
            Nog geen project in deze toepassing. Bekijk wel het{" "}
            <Link href="/projecten">overzicht van projecten</Link>.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {relatedProjects.map((project) => (
              <li key={project.slug}>
                <Link href={`/projecten/${project.slug}`}>{project.title}</Link>
                <span className="font-mono text-[13px] text-kg-text-2"> · {toepassingNaam}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12 border border-kg-lijn bg-kg-kalk p-5">
        <h2 className="text-[22px] font-medium">{page.cta}</h2>
        <p className="mt-2 max-w-xl text-[15px] leading-[1.5] text-kg-text-2">
          Stuur de maten mee. Wij rekenen paneel en hulpstukken in één kleur. Bel {site.phone} of app via WhatsApp.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/offerte" className={cn(buttonVariants({ variant: "primary" }), "no-underline hover:no-underline")}>
            Vraag een offerte aan
          </Link>
          <a href={site.phoneHref} className={cn(buttonVariants({ variant: "secondary" }), "no-underline hover:no-underline")}>
            {site.phone}
          </a>
        </div>
      </section>
    </article>
  );
}
