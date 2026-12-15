import type { MetadataRoute } from "next";

import { blogPosts } from "@/data/blog/posts";
import { projects } from "@/data/projects";
import { articles } from "@/lib/kozijnen/kennis";
import { allLayouts, GROUPS, layoutPath } from "@/lib/kozijnen/layouts";
import { staticBrands } from "@/lib/catalog/static";
import { getCatalog } from "@/lib/catalog";
import { categoryPath, pageSeo } from "@/data/seo/category-pages";
import { clusterList } from "@/data/seo/kozijn-cluster";
import { listPublishedAntwoordPages } from "@/data/antwoord/pages";
import { BE_LEAD_PATH } from "@/lib/be-lead";
import { isHiddenCustomerBrand } from "@/lib/catalog/customer-text";
import { CONTENT_UPDATED } from "@/lib/seo/dates";

export const revalidate = 3600;

const base = "https://www.kunststof-gevel.nl";
const contentDate = new Date(CONTENT_UPDATED);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getCatalog();
  const paths = [
    "",
    categoryPath("gevelbekleding"),
    "/keralit-gevelbekleding",
    "/zierer-steenstrips",
    categoryPath("hpl-platen"),
    categoryPath("sandwichpanelen"),
    categoryPath("composiet-vlonderplanken"),
    categoryPath("dakranden"),
    pageSeo.boeiKeralit.path,
    pageSeo.boeiVinyplus.path,
    pageSeo.boeiMilexx.path,
    categoryPath("plafondpanelen"),
    pageSeo.plafondBadkamer.path,
    pageSeo.plafondOverstek.path,
    pageSeo.rabatdelen.path,
    categoryPath("kozijnafwerking"),
    pageSeo.kozijnAfwerkprofielen.path,
    categoryPath("vensterbanken"),
    "/kunststof-kozijnen",
    "/merken",
    "/staalaanvraag",
    "/offerte",
    "/offerte-montage",
    BE_LEAD_PATH,
    ...clusterList.map((page) => page.path),
    "/contact",
    "/showroom",
    "/zakelijk",
    "/zakelijk/snelbestellen",
    "/projecten",
    "/toepassingen",
    "/toepassingen/dakkapel",
    "/toepassingen/dakrand",
    "/toepassingen/chalet-schuur",
    "/toepassingen/uitbouw",
    "/hulpstukken",
    "/gevel-compleet",
    "/reviews",
    "/over-ons",
    "/blog",
    "/privacy",
    "/algemene-voorwaarden",
    "/herroepingsrecht",
    "/verzenden-retour",
    "/klachtenprocedure",
  ];

  const stocked = new Set(catalog.products.map((product) => product.brandSlug));
  const brands = new Map<string, { slug: string }>();
  for (const brand of [...staticBrands, ...catalog.brands]) {
    if (brand.slug === "overig" || isHiddenCustomerBrand(brand.slug, brand.name)) continue;
    // New lines stay out of the sitemap until a product exists. Empty legacy brands stay.
    if (!stocked.has(brand.slug) && brand.slug.startsWith("hpl")) continue;
    if (!stocked.has(brand.slug) && (brand.slug === "renolit" || brand.slug === "abet")) continue;
    brands.set(brand.slug, brand);
  }

  return [
    ...paths.map((path) => ({
      url: `${base}${path === pageSeo.boeiVinyplus.path ? `${path}/` : path || "/"}`,
      lastModified: contentDate,
    })),
    ...[...brands.values()].map((brand) => ({
      url: `${base}/merken/${brand.slug}`,
      lastModified: contentDate,
    })),
    ...catalog.products.map((product) => ({
      url: `${base}/producten/${product.slug}`,
      ...(product.updatedAt ? { lastModified: new Date(product.updatedAt) } : {}),
    })),
    ...blogPosts.map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: new Date(post.date),
    })),
    ...projects.map((project) => ({
      url: `${base}/projecten/${project.slug}`,
      lastModified: new Date(project.date),
    })),
    ...GROUPS.map((group) => ({
      url: `${base}${group.href}`,
      lastModified: contentDate,
    })),
    ...allLayouts().map((layout) => ({
      url: `${base}${layoutPath(layout)}`,
      lastModified: contentDate,
    })),
    {
      url: `${base}/kunststof-kozijnen/kennisbank`,
      lastModified: contentDate,
    },
    ...articles.map((article) => ({
      url: `${base}/kunststof-kozijnen/kennisbank/${article.slug}`,
      lastModified: contentDate,
    })),
    {
      url: `${base}/kunststof-kozijnen/kennisbank/hoe-moet-je-meten/formulier`,
      lastModified: contentDate,
    },
    ...listPublishedAntwoordPages().map((page) => ({
      url: `${base}/antwoord/${page.slug}`,
      lastModified: contentDate,
    })),
  ];
}
