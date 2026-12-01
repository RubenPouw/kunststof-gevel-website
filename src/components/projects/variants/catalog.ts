import type { Metadata } from "next";

import { labelForUse, projectShop, projectUses } from "@/data/project-shop";
import { projectBrands, projects } from "@/data/projects";

export type ArchivePhoto = {
  src: string;
  alt: string;
  position: string;
};

export type ArchiveCard = {
  slug: string;
  title: string;
  rowTitle: string;
  rowText: string;
  card: string;
  brand: string;
  brandSlug: string;
  color: string;
  facts: string[];
  useLabel: string;
  useId: string;
  region: string;
  regionKnown: boolean;
  href: string;
  articleHref: string;
  articleLabel: string;
  photos: ArchivePhoto[];
  paragraphs: string[];
  dateLabel: string;
};

/** Merken in het archief, plus Eurotexx (in het assortiment, nog zonder projectfoto). */
export const archiveBrands = [
  ...projectBrands.map((brand) => ({ slug: brand.slug, label: brand.label })),
  { slug: "eurotexx", label: "Eurotexx" },
] as const;

export const archiveRegions = [
  { id: "belgie", label: "België" },
  { id: "onbekend", label: "Niet vastgelegd" },
] as const;

const MISSING = "Nog niet vastgelegd";

export function archiveCards(): ArchiveCard[] {
  return projects.map((project) => {
    const shop = projectShop[project.slug];
    const regionKnown = project.facts.includes("België");
    const dateLabel = new Date(project.date).toLocaleDateString("nl-NL", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return {
      slug: project.slug,
      title: project.title,
      rowTitle: project.rowTitle,
      rowText: project.rowText,
      card: project.card,
      brand: project.brand,
      brandSlug: project.brandSlug,
      color: project.color,
      facts: project.facts,
      useLabel: shop ? labelForUse(shop.toepassing) : MISSING,
      useId: shop?.toepassing ?? "onbekend",
      region: regionKnown ? "België" : MISSING,
      regionKnown,
      href: `/projecten/${project.slug}`,
      articleHref: project.article.href,
      articleLabel: project.article.label,
      photos: project.photos.map((photo) => ({
        src: photo.src,
        alt: photo.alt,
        position: photo.position ?? "center",
      })),
      paragraphs: project.paragraphs,
      dateLabel,
    };
  });
}

export function archiveUses() {
  const cards = archiveCards();
  return projectUses
    .filter((use) => cards.some((card) => card.useId === use.id))
    .map((use) => ({ id: use.id, label: use.label }));
}

export function caseSpecs(card: ArchiveCard): { label: string; value: string; missing: boolean }[] {
  return [
    { label: "Product", value: card.brand, missing: false },
    { label: "Kleur", value: card.color, missing: false },
    { label: "Toepassing", value: card.useLabel, missing: false },
    { label: "m²", value: MISSING, missing: true },
    { label: "Duur", value: MISSING, missing: true },
    { label: "Plaats", value: card.region, missing: !card.regionKnown },
  ];
}

export function variantMetadata(title: string, path: string): Metadata {
  return {
    title,
    description: "Voorbeeld van de projectenpagina voor montage. Deze route wordt niet geïndexeerd.",
    alternates: { canonical: path },
    robots: { index: false, follow: false },
  };
}
