"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import type { ArchiveCard } from "@/components/projects/variants/catalog";
import { cn } from "@/lib/utils";

type Option = { id: string; label: string };

export function ProjectArchive({
  cards,
  brands,
  uses,
  regions,
}: {
  cards: ArchiveCard[];
  brands: readonly Option[];
  uses: readonly Option[];
  regions: readonly Option[];
}) {
  const [brand, setBrand] = useState("");
  const [useId, setUseId] = useState("");
  const [region, setRegion] = useState("");

  const visible = useMemo(
    () =>
      cards.filter((card) => {
        if (brand && card.brandSlug !== brand) return false;
        if (useId && card.useId !== useId) return false;
        if (region === "belgie" && !card.regionKnown) return false;
        if (region === "onbekend" && card.regionKnown) return false;
        return true;
      }),
    [brand, cards, region, useId],
  );

  const brandLabel = brands.find((item) => item.id === brand)?.label;

  return (
    <div>
      <div className="grid gap-5">
        <FilterRow legend="Merk" value={brand} onChange={setBrand} options={brands} />
        <FilterRow legend="Toepassing" value={useId} onChange={setUseId} options={uses} />
        <FilterRow legend="Regio" value={region} onChange={setRegion} options={regions} />
      </div>
      <p className="mt-5 font-mono text-[13px] text-kg-text-2">
        {visible.length} {visible.length === 1 ? "project" : "projecten"}
      </p>

      {visible.length === 0 ? (
        <p className="mt-6 border border-kg-lijn bg-kg-kalk px-6 py-14 text-center text-[16px] leading-normal text-kg-navy">
          {brandLabel
            ? `Nog geen ${brandLabel}-projectfoto in dit archief. De foto's die we hebben zijn van Keralit, VinyPlus en Kerrafront.`
            : "Geen project met deze combinatie. De foto's die we hebben zijn van Keralit, VinyPlus en Kerrafront."}
        </p>
      ) : (
        <ul className="mt-6 grid gap-10 sm:grid-cols-2">
          {visible.map((card, index) => (
            <li key={card.slug} className={index === 0 ? "sm:col-span-2" : undefined}>
              <ArchiveTile card={card} wide={index === 0} priority={index === 0} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ArchiveTile({ card, wide, priority }: { card: ArchiveCard; wide: boolean; priority: boolean }) {
  const photo = card.photos[0];
  return (
    <article>
      <Link href={card.href} className="group block text-inherit no-underline hover:no-underline">
        <span
          className={cn(
            "relative block overflow-hidden bg-kg-kalk bevel-16",
            wide ? "aspect-[16/9]" : "aspect-[4/3]",
          )}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            priority={priority}
            sizes={wide ? "(min-width: 1024px) 70vw, 100vw" : "(min-width: 1024px) 34vw, 100vw"}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            style={{ objectPosition: photo.position }}
          />
        </span>
        <span className="mt-4 block text-[20px] leading-snug font-medium tracking-[-0.03em] group-hover:underline sm:text-[22px]">
          {card.rowTitle}
        </span>
      </Link>
      <p className="mt-2 font-mono text-[13px] text-kg-text-2">
        {card.brand} · {card.color} · {card.useLabel}
      </p>
      <p className="mt-3 max-w-xl text-[15px] leading-normal text-kg-text-2">{card.rowText}</p>
      <p className="mt-3 font-mono text-[13px] text-kg-navy">
        Plaats: {card.regionKnown ? card.region : "nog niet vastgelegd"}
      </p>
    </article>
  );
}

function FilterRow({
  legend,
  value,
  onChange,
  options,
}: {
  legend: string;
  value: string;
  onChange: (next: string) => void;
  options: readonly Option[];
}) {
  return (
    <fieldset>
      <legend className="font-mono text-[13px] text-kg-text-2">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        <Chip pressed={value === ""} onClick={() => onChange("")}>
          Alle
        </Chip>
        {options.map((option) => (
          <Chip key={option.id} pressed={value === option.id} onClick={() => onChange(option.id)}>
            {option.label}
          </Chip>
        ))}
      </div>
    </fieldset>
  );
}

function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "min-h-11 border px-3 text-[14px]",
        pressed ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-white text-kg-navy hover:bg-kg-kalk",
      )}
    >
      {children}
    </button>
  );
}
