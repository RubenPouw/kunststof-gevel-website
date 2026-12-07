import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AntwoordArticle } from "@/components/antwoord/antwoord-article";
import { getPublishedAntwoordPage, listPublishedAntwoordPages } from "@/data/antwoord/pages";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = true;

export function generateStaticParams() {
  return listPublishedAntwoordPages().map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getPublishedAntwoordPage(slug);
  if (!page) return { title: "Antwoord", robots: { index: false, follow: false } };
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/antwoord/${page.slug}` },
  };
}

export default async function AntwoordRoute({ params }: Props) {
  const { slug } = await params;
  const page = getPublishedAntwoordPage(slug);
  if (!page) notFound();
  return <AntwoordArticle page={page} />;
}
