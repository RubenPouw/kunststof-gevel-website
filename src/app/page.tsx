import type { Metadata } from "next";

import { AssortmentGrid } from "@/components/home/assortment-grid";
import { Bestsellers } from "@/components/home/bestsellers";
import { BrandMarquee } from "@/components/home/brand-marquee";
import { BusinessBand } from "@/components/home/business-band";
import { FaqReviews } from "@/components/home/faq-reviews";
import { HomeGuides } from "@/components/seo/home-guides";
import { HomeHero } from "@/components/home/home-hero";
import { ProjectMosaic } from "@/components/home/project-mosaic";
import { HomeQuotes } from "@/components/reviews/home-quotes";
import { ReviewBar } from "@/components/reviews/review-bar";
import { SamplesSection } from "@/components/home/samples-section";
import { RichText } from "@/components/seo/article";
import { JsonLd } from "@/components/seo/json-ld";
import { getFeaturedProducts, listBrands, listCategories, listProducts } from "@/lib/catalog";
import { faqJsonLd } from "@/lib/seo/schema";
import { getReviewSnapshot } from "@/lib/reviews/read";
import { faqs, homeCanonical, homePageMetadata, homeSeoText } from "@/lib/site";

export const metadata: Metadata = homePageMetadata();

export const revalidate = 3600;

export default async function HomePage() {
  const [featured, brands, categories, products] = await Promise.all([
    getFeaturedProducts(),
    listBrands(),
    listCategories(),
    listProducts(),
  ]);
  const counts = Object.fromEntries(
    categories.map((category) => [
      category.slug,
      products.filter((product) => product.category === category.slug).length,
    ]),
  );
  const reviews = await getReviewSnapshot();

  return (
    <div className="pb-8">
      <link rel="canonical" href={homeCanonical} />
      <meta property="og:url" content={homeCanonical} />
      <JsonLd data={faqJsonLd(faqs)} />
      <div className="max-md:hidden">
        <ReviewBar />
      </div>
      <HomeHero />
      <AssortmentGrid counts={counts} total={products.length} />
      <BrandMarquee brands={brands} />
      <Bestsellers products={featured} />
      <SamplesSection />
      <ProjectMosaic />
      <HomeQuotes reviews={reviews.reviews} />
      <BusinessBand />
      <HomeGuides />
      <section className="container-kg pb-2">
        <div className="max-w-3xl border-t border-kg-lijn pt-10">
          <p className="text-[16px] leading-[1.5] text-kg-text-2">
            <RichText text={homeSeoText} />
          </p>
        </div>
      </section>
      <FaqReviews />
    </div>
  );
}
