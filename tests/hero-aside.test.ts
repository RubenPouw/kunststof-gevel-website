import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  HERO_ASIDE_MODE,
  panelPhotoForBrand,
  panelPhotoForProduct,
} from "../src/lib/catalog/hero-aside.ts";
import type { Product, ProductGroup, ProductImage, ProductVariant, ProfileType } from "../src/lib/catalog/types.ts";

const OWN = "https://cdn.shopify.com/s/files/1/1091/6698/5554/files";
const FOREIGN = "https://cdn.shopify.com/s/files/1/9/9/9/files/other.jpg";

function photo(file: string, alt = ""): ProductImage {
  return { url: `${OWN}/${file}.jpg`, alt };
}

function variant(colorName = "Antraciet"): ProductVariant {
  return {
    sku: colorName,
    ean: "",
    colorName,
    hex: "#3A3D41",
    length: "6 m",
    price: 100,
    inStock: true,
    colorFamily: "donker",
    sampleId: colorName,
  };
}

function panel(options: {
  slug: string;
  name: string;
  brandSlug?: string;
  profileType?: ProfileType;
  productGroup?: ProductGroup;
  category?: Product["category"];
  workingWidthMm?: number;
  images?: ProductImage[];
  variantImage?: ProductImage;
}): Product {
  const chosen = variant();
  if (options.variantImage) chosen.image = options.variantImage;
  return {
    slug: options.slug,
    name: options.name,
    vendor: "Keralit",
    brand: "Keralit",
    brandSlug: options.brandSlug ?? "keralit",
    category: options.category ?? "gevelbekleding",
    description: "",
    specs: [],
    relatedSlugs: [],
    variants: [chosen],
    price: 100,
    inStock: true,
    meta: "",
    palette: [],
    colors: [],
    length: "6 m",
    images: options.images ?? [],
    productGroup: options.productGroup ?? "gevelpaneel",
    profileType: options.profileType ?? "sponning",
    sampleable: true,
    workingWidthMm: options.workingWidthMm,
  };
}

test("product pages still use a real panel photo, brand pages do not", () => {
  assert.equal(HERO_ASIDE_MODE, "photo");
  const product = readFileSync(new URL("../src/app/producten/[slug]/product-detail.tsx", import.meta.url), "utf8");
  assert.equal(product.includes("HeroAside"), true);
  const hero = readFileSync(new URL("../src/components/catalog/brand-hero.tsx", import.meta.url), "utf8");
  assert.equal(hero.includes("repeating-linear-gradient"), false);
  assert.equal(hero.includes("#2f3236"), false);
  assert.equal(hero.includes("HeroAside"), false);
});

test("a brand hero uses the first profile panel that has an own-store photo", () => {
  const products = [
    panel({
      slug: "keralit-dakrandpaneel-300mm",
      name: "Keralit dakrandpaneel 300mm",
      category: "dakranden",
      profileType: "dakrand",
      productGroup: "gevelpaneel",
      images: [photo("dakrand")],
    }),
    panel({
      slug: "keralit-sponningdeel-167mm",
      name: "Keralit sponningdeel 167mm",
      workingWidthMm: 167,
    }),
    panel({
      slug: "keralit-sponningdeel-143mm",
      name: "Keralit sponningdeel 143mm",
      workingWidthMm: 143,
      images: [photo("sponning-143", "Keralit sponningdeel 143 mm")],
    }),
    panel({
      slug: "keralit-schroef",
      name: "Keralit schroef",
      category: "montage",
      productGroup: "toebehoren",
      profileType: "overig",
      images: [photo("schroef")],
    }),
  ];
  const picked = panelPhotoForBrand(products, { slug: "keralit", name: "Keralit" });
  assert.equal(picked?.productSlug, "keralit-sponningdeel-143mm");
  assert.equal(picked?.source, "brand");
  assert.match(picked?.url ?? "", /sponning-143/);
});

test("a product without a photo borrows the same profile, and ignores another shop", () => {
  const bare = panel({
    slug: "keralit-sponningdeel-167mm",
    name: "Keralit sponningdeel 167mm",
    workingWidthMm: 167,
    images: [{ url: FOREIGN, alt: "andere winkel" }],
  });
  const potdeksel = panel({
    slug: "keralit-potdeksel-177mm",
    name: "Keralit potdeksel 177mm",
    profileType: "potdeksel",
    workingWidthMm: 177,
    images: [photo("potdeksel")],
  });
  const sibling = panel({
    slug: "keralit-sponningdeel-143mm",
    name: "Keralit sponningdeel 143mm",
    workingWidthMm: 143,
    images: [photo("sponning-143")],
  });
  const picked = panelPhotoForProduct(bare, [bare, potdeksel, sibling]);
  assert.equal(picked?.productSlug, "keralit-sponningdeel-143mm");
  assert.equal(picked?.source, "brand");
});

test("a product keeps its own Shopify photo, including one that only sits on a variant", () => {
  const own = panel({
    slug: "keralit-sponningdeel-190mm",
    name: "Keralit sponningdeel 190mm",
    workingWidthMm: 190,
    variantImage: photo("variant-190"),
  });
  const sibling = panel({
    slug: "keralit-sponningdeel-143mm",
    name: "Keralit sponningdeel 143mm",
    workingWidthMm: 143,
    images: [photo("sponning-143")],
  });
  const picked = panelPhotoForProduct(own, [own, sibling]);
  assert.equal(picked?.source, "product");
  assert.match(picked?.url ?? "", /variant-190/);
});

test("a plank photo wins over a clip when the brand has no facade profile card", () => {
  const clip = panel({
    slug: "thomdeck-verbindingsclip",
    name: "ThomDeck verbindingsclip",
    brandSlug: "thomdeck",
    category: "montage",
    productGroup: "toebehoren",
    profileType: "overig",
    images: [photo("clip")],
  });
  const plank = panel({
    slug: "thomdeck-terrasplank",
    name: "ThomDeck terrasplank classic",
    brandSlug: "thomdeck",
    category: "dakranden",
    productGroup: "toebehoren",
    profileType: "overig",
    images: [photo("plank")],
  });
  const picked = panelPhotoForBrand([clip, plank], { slug: "thomdeck", name: "ThomDeck" });
  assert.equal(picked?.productSlug, "thomdeck-terrasplank");
});

test("a brand with no own-store photo stays empty, a dakrand photo is used when nothing else exists", () => {
  const empty = panel({ slug: "leeg", name: "Leeg paneel", brandSlug: "profex", images: [{ url: FOREIGN, alt: "" }] });
  assert.equal(panelPhotoForBrand([empty], { slug: "profex", name: "Profex" }), null);

  const dakrand = panel({
    slug: "keralit-dakrandpaneel-300mm",
    name: "Keralit dakrandpaneel 300mm",
    category: "dakranden",
    profileType: "dakrand",
    images: [photo("dakrand")],
  });
  const picked = panelPhotoForBrand([dakrand], { slug: "keralit", name: "Keralit" });
  assert.equal(picked?.productSlug, "keralit-dakrandpaneel-300mm");
});
