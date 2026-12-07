import type { SeoFaq, SeoSection } from "@/data/seo/brands";

export type AntwoordTable = {
  caption: string;
  headers: string[];
  rows: string[][];
};

/**
 * Antwoordpagina voor Content.
 * published false: geen route, geen sitemap, noindex als iemand de slug toch raakt.
 */
export type AntwoordPage = {
  slug: string;
  published: boolean;
  title: string;
  description: string;
  /** Twee of drie zinnen, bovenaan. */
  answer: readonly string[];
  table: AntwoordTable;
  sections: SeoSection[];
  faqs: readonly SeoFaq[];
};
