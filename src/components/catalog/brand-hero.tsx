import Image from "next/image";
import Link from "next/link";

import { RichText } from "@/components/seo/article";
import { buttonVariants } from "@/components/ui/button";
import { officialBrandLogo, brandLogoSrc } from "@/lib/catalog/brand-logos";
import type { BrandHeroVariant } from "@/lib/catalog/brand-hero-variant";
import type { Brand } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

function BrandMark({ src, className }: { src: string; className?: string }) {
  return (
    <Image
      src={src}
      alt=""
      width={220}
      height={64}
      unoptimized
      priority
      className={cn("w-auto object-contain object-left", className)}
    />
  );
}

function Crumb({ name }: { name: string }) {
  return (
    <p className="font-mono text-[13px] text-kg-text-2">
      <Link href="/" className="no-underline hover:underline">
        Home
      </Link>
      {" / "}
      <Link href="/merken" className="no-underline hover:underline">
        Merken
      </Link>
      {" / "}
      {name}
    </p>
  );
}

function HeroActions({
  name,
  tone,
  layout,
  className,
}: {
  name: string;
  tone: "light" | "dark";
  layout: "row" | "stack";
  className?: string;
}) {
  const primary = tone === "dark" ? "signal" : "primary";
  const secondary = tone === "dark" ? "on-dark" : "outline";
  const sample = (
    <Link
      href="/#stalen"
      className={cn(buttonVariants({ variant: primary, size: "sm" }), "no-underline hover:no-underline")}
    >
      {name} stalen aanvragen
    </Link>
  );
  const montage = (
    <Link
      href="/blog/montage-kunststof-gevelbekleding"
      className={cn(buttonVariants({ variant: secondary, size: "sm" }), "no-underline hover:no-underline")}
    >
      Montage-uitleg
    </Link>
  );
  const quote = (
    <Link
      href="/offerte"
      className={cn(
        "font-mono text-[13px] underline",
        tone === "dark" ? "text-kg-kalk hover:text-kg-kalk" : "text-kg-navy",
      )}
    >
      Groot project? Prijs op maat
    </Link>
  );

  if (layout === "stack") {
    return (
      <div className={cn("flex flex-col items-start gap-2", className)}>
        <div className="flex flex-wrap gap-2">
          {sample}
          {montage}
        </div>
        {quote}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-2 lg:flex-nowrap", className)}>
      {sample}
      {montage}
      {quote}
    </div>
  );
}

function VariantA({
  title,
  intro,
  name,
  logo,
}: {
  title: string;
  intro: string;
  name: string;
  logo?: string;
}) {
  return (
    <div className="mt-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {logo ? <BrandMark src={logo} className="h-8 max-w-[9.5rem] lg:h-9" /> : null}
        <h1 className="brand-hero-title text-kg-navy">{title}</h1>
      </div>
      <p className="mt-2 max-w-3xl text-[15px] leading-snug text-kg-navy">
        <RichText text={intro} />
      </p>
      <HeroActions name={name} tone="light" layout="row" className="mt-3" />
    </div>
  );
}

function VariantB({
  title,
  intro,
  name,
  logo,
}: {
  title: string;
  intro: string;
  name: string;
  logo?: string;
}) {
  return (
    <div className="mt-3 border-2 border-kg-navy bg-kg-navy">
      <div className="flex flex-col gap-3 p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          {logo ? (
            <div className="shrink-0 self-start bg-white px-2.5 py-1.5 sm:self-center">
              <BrandMark src={logo} className="h-8 max-w-[8.5rem]" />
            </div>
          ) : null}
          <div className="min-w-0">
            <h1 className="brand-hero-title text-kg-kalk">{title}</h1>
            <p className="brand-hero-on-dark mt-1 max-w-xl text-[14px] leading-snug text-kg-kalk">
              <RichText text={intro} />
            </p>
          </div>
        </div>
        <HeroActions name={name} tone="dark" layout="stack" className="shrink-0 lg:items-end" />
      </div>
    </div>
  );
}

function VariantC({
  title,
  intro,
  name,
  logo,
  brandName,
}: {
  title: string;
  intro: string;
  name: string;
  logo?: string;
  brandName: string;
}) {
  const logoIsTitle = Boolean(logo) && title === brandName;
  return (
    <div className="mt-2">
      {logo ? <BrandMark src={logo} className="h-12 max-w-[15rem] lg:h-14" /> : null}
      <h1
        className={
          logoIsTitle
            ? "sr-only"
            : logo
              ? "brand-hero-kicker mt-1 text-kg-navy"
              : "brand-hero-title text-kg-navy"
        }
      >
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-snug font-medium text-kg-navy">
        <RichText text={intro} />
      </p>
      <HeroActions name={name} tone="light" layout="row" className="mt-3" />
    </div>
  );
}

export function BrandHero({
  brand,
  intro,
  heading,
  variant = "a",
}: {
  brand: Brand;
  intro: string;
  heading?: string;
  variant?: BrandHeroVariant;
}) {
  const logo = officialBrandLogo(brand.slug) ?? brandLogoSrc(brand.slug);
  const title = heading || brand.name;
  const copy = { title, intro, name: brand.name, logo };

  return (
    <section className="container-kg pt-4 lg:pt-5" data-brand-hero={variant}>
      <Crumb name={brand.name} />
      {variant === "b" ? (
        <VariantB {...copy} />
      ) : variant === "c" ? (
        <VariantC {...copy} brandName={brand.name} />
      ) : (
        <VariantA {...copy} />
      )}
    </section>
  );
}
