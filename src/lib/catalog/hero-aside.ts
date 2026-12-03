import { isProfileCardProduct, pickBrandProfiles } from "@/lib/catalog/brand-profiles";
import type { Product, ProductImage } from "@/lib/catalog/types";
import { productAlt } from "@/lib/seo/alt";
import { isOwnStorePhoto } from "@/lib/shopify/image";

/**
 * Right-hand block on brand pages, and the large product photo when Shopify has no file.
 * "photo": a real panel photo from this brand.
 * "logo": a small brand mark on a light field.
 * Ruben chooses. This PR defaults to "photo".
 */
export const HERO_ASIDE_MODE = "photo" as const;

export type HeroAsideMode = "photo" | "logo";

export type HeroAsidePhoto = {
  url: string;
  alt: string;
  productSlug: string;
  productName: string;
  /** product: this article's own file. brand: another article of the same brand. */
  source: "product" | "brand";
};

function ownProductImage(product: Pick<Product, "images" | "variants">): ProductImage | undefined {
  for (const image of product.images ?? []) {
    if (isOwnStorePhoto(image.url)) return image;
  }
  for (const variant of product.variants ?? []) {
    if (variant.image && isOwnStorePhoto(variant.image.url)) return variant.image;
  }
  return undefined;
}

function toPhoto(product: Product, source: HeroAsidePhoto["source"]): HeroAsidePhoto | undefined {
  const image = ownProductImage(product);
  if (!image) return undefined;
  const alt = image.alt?.trim();
  return {
    url: image.url,
    alt: alt && alt.length > 2 ? alt : productAlt(product),
    productSlug: product.slug,
    productName: product.name,
    source,
  };
}

function firstPhoto(products: Product[], source: HeroAsidePhoto["source"]) {
  for (const product of products) {
    const photo = toPhoto(product, source);
    if (photo) return photo;
  }
  return undefined;
}

/** A visible board, plate or sill. Clips, caps and trims stay behind those. */
function looksLikePanelFace(product: Product) {
  const name = product.name;
  if (!/paneel|plank|plaat|rabat|sponning|potdeksel|vensterbank|steenstrip|quattro|rondkant/i.test(name)) return false;
  return !/eindkap|verbind|schroef|\bclip\b|profiel|\bhoek\b/i.test(name);
}

/** First real Shopify photo of this brand. Profile panels first, then any other own-store file. */
export function panelPhotoForBrand(
  products: Product[],
  brand: { slug: string; name?: string },
): HeroAsidePhoto | null {
  const scoped = products.filter((product) => product.brandSlug === brand.slug);
  const profiles = pickBrandProfiles(scoped, brand).products;
  const profileHit = firstPhoto(profiles, "brand");
  if (profileHit) return profileHit;
  const rest = scoped.filter((product) => !profiles.some((item) => item.slug === product.slug));
  const panelHit = firstPhoto(rest.filter(isProfileCardProduct), "brand");
  if (panelHit) return panelHit;
  const faceHit = firstPhoto(rest.filter(looksLikePanelFace), "brand");
  if (faceHit) return faceHit;
  return firstPhoto(rest, "brand") ?? null;
}

/**
 * This product's own Shopify photo, or the first photo of a matching panel of the same brand.
 * Null only when the brand has no own-store photo at all.
 */
export function panelPhotoForProduct(product: Product, products: Product[]): HeroAsidePhoto | null {
  const own = toPhoto(product, "product");
  if (own) return own;
  const siblings = products.filter((item) => item.slug !== product.slug && item.brandSlug === product.brandSlug);
  if (product.profileType && product.profileType !== "overig") {
    const sameProfile = siblings.filter(
      (item) => item.profileType === product.profileType && isProfileCardProduct(item),
    );
    const ranked = pickBrandProfiles(sameProfile, { slug: product.brandSlug, name: product.brand }).products;
    const match = firstPhoto(ranked.length ? ranked : sameProfile, "brand");
    if (match) return match;
  }
  return panelPhotoForBrand(siblings, { slug: product.brandSlug, name: product.brand });
}
