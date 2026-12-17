import assert from "node:assert/strict";
import test from "node:test";

import { brandLogoSrc } from "../src/lib/catalog/brand-logos.ts";
import { isHiddenOnKunststofGevel } from "../src/lib/catalog/visibility.ts";
import { matchProductLine } from "../src/lib/catalog/text-rules.ts";
import { assembleCatalog } from "../src/lib/shopify/catalog.ts";
import {
  KNOWN_BRANDS,
  categoryForBrand,
  categoryFromProductType,
  inferCategory,
  mapShopifyProduct,
  resolvePublicCategory,
} from "../src/lib/shopify/map.ts";
import type { ShopifyProduct } from "../src/lib/shopify/types.ts";

function shop(partial: Pick<ShopifyProduct, "handle" | "title"> & Partial<ShopifyProduct>): ShopifyProduct {
  return {
    id: `gid://shopify/Product/${partial.handle}`,
    description: "Omschrijving die lang genoeg is om te bewaren.",
    productType: "",
    vendor: "AJ Fust",
    tags: [],
    availableForSale: true,
    options: [{ name: "Title" }],
    featuredImage: null,
    images: { nodes: [] },
    variants: {
      nodes: [
        {
          id: `gid://shopify/ProductVariant/${partial.handle}`,
          title: "Default Title",
          sku: "SKU-1",
          availableForSale: true,
          price: { amount: "12.00", currencyCode: "EUR" },
          selectedOptions: [{ name: "Title", value: "Default Title" }],
          image: null,
        },
      ],
    },
    ...partial,
  };
}

test("product types land on dakranden and plafondpanelen, not on hygienische wandbekleding", () => {
  assert.equal(categoryFromProductType("Dakranden"), "dakranden");
  assert.equal(categoryFromProductType("Plafondpanelen"), "plafondpanelen");
  assert.equal(categoryFromProductType("Hygienische wandbekleding"), undefined);
  assert.equal(categoryFromProductType("Hygiënische wandbekleding"), undefined);
  assert.equal(
    isHiddenOnKunststofGevel({ handle: "wand-wit", title: "Wand wit", productType: "Hygiënische wandbekleding" }),
    true,
  );
});

test("unipanel panels and florence leave gevel, even when the stored type still says gevel", () => {
  assert.equal(
    inferCategory(
      shop({
        handle: "unipanel-bouwpaneel-185x16mm",
        title: "Unipanel bouwpaneel 185x16mm",
        productType: "Gevelbekleding",
      }),
      ["gevelbekleding"],
    ),
    "dakranden",
  );
  assert.equal(
    inferCategory(
      shop({
        handle: "unipanel-sierlijst-36x52mm",
        title: "Unipanel sierlijst 36x52mm",
        productType: "Dakranden",
      }),
      ["gevelbekleding"],
    ),
    "dakranden",
  );
  assert.equal(
    inferCategory(
      shop({
        handle: "florence-buitenplafond-paneel-250x16-5-mm",
        title: "Florence buitenplafond paneel 250x16,5 mm",
        productType: "Plafondpanelen",
      }),
      ["wandpanelen"],
    ),
    "plafondpanelen",
  );
  assert.equal(
    inferCategory(
      shop({
        handle: "startprofiel-2-dl-florence-buitenplafond",
        title: "Startprofiel 2-dl Florence buitenplafond",
        productType: "Kunststof profielen",
      }),
      ["montage"],
    ),
    "plafondpanelen",
  );
  assert.equal(
    resolvePublicCategory({
      category: "gevelbekleding",
      productType: "Wandpanelen",
      name: "Unipanel bouwpaneel 610x16mm",
      slug: "unipanel-bouwpaneel-610x16mm",
      brandSlug: "unipanel",
    }),
    "dakranden",
  );
  assert.equal(
    resolvePublicCategory({
      category: "gevelbekleding",
      productType: "Gevelbekleding",
      name: "Florence binnenplafond paneel 250x10mm",
      slug: "florence-binnenplafond-paneel-250x10mm",
      brandSlug: "florence",
    }),
    "plafondpanelen",
  );
  assert.equal(
    resolvePublicCategory({
      category: "gevelbekleding",
      productType: "Gevelbekleding",
      name: "Keralit sponningdeel 143 mm",
      slug: "keralit-sponningdeel-143",
      brandSlug: "keralit",
    }),
    "gevelbekleding",
  );
  assert.equal(
    resolvePublicCategory({
      category: "montage",
      productType: "Montage",
      name: "Unipanel schroef 4x50 100st",
      slug: "unipanel-schroef-4x50-100st-incl-dopjes",
      brandSlug: "unipanel",
    }),
    "montage",
  );
});

test("Heering ceiling and hygiene boards leave gevelbekleding", () => {
  const boards = [
    ["platpaneel-100x9mm", "Platpaneel 100x9mm", "Wandpanelen"],
    ["sponningschroot-250x10mm", "Sponningschroot 250x10mm", "Sponningdelen"],
    ["rabatdeel-hardschuim-150mm", "Rabatdeel hardschuim 150mm", "Rabatdelen"],
    ["foodcare-paneel-massief-200x8mm", "Foodcare paneel massief 200x8mm", "Wandpanelen"],
  ] as const;
  for (const [handle, title, productType] of boards) {
    assert.equal(inferCategory(shop({ handle, title, productType }), ["gevelbekleding"]), "plafondpanelen");
    assert.equal(
      resolvePublicCategory({
        category: "gevelbekleding",
        productType,
        name: title,
        slug: handle,
        brandSlug: "heering",
      }),
      "plafondpanelen",
    );
  }
  assert.equal(
    inferCategory(
      shop({
        handle: "novicell-sponningdeel-167-mm-fijne-nerf",
        title: "Novicell sponningdeel 167 mm fijne nerf",
        productType: "Sponningdelen",
      }),
      ["gevelbekleding"],
    ),
    "gevelbekleding",
  );
  assert.equal(
    inferCategory(
      shop({
        handle: "multitexx-gevelpaneel-250-mm-structuur",
        title: "Multitexx gevelpaneel 250 mm structuur",
        productType: "Sponningdelen",
      }),
    ),
    "gevelbekleding",
  );
});

test("a vensterbank leaves kozijnafwerking, by type, title or handle", () => {
  assert.equal(categoryFromProductType("Vensterbank"), "vensterbanken");
  assert.equal(categoryFromProductType("Vensterbanken"), "vensterbanken");
  assert.equal(
    inferCategory(
      shop({
        handle: "milinboard-vensterbank-type-b-250-mm-1",
        title: "Milinboard vensterbank type B 250 mm",
        productType: "Kozijnafwerking",
      }),
      ["kozijnafwerking"],
    ),
    "vensterbanken",
  );
  assert.equal(
    inferCategory(
      shop({
        handle: "eindkap-werzalit-vensterbank-1",
        title: "Eindkap Werzalit",
        productType: "Montage",
      }),
    ),
    "vensterbanken",
  );
  assert.equal(
    inferCategory(
      shop({
        handle: "novaboard-eindkap-links",
        title: "Novaboard eindkap links",
        productType: "Kozijnafwerking",
      }),
    ),
    "kozijnafwerking",
  );
  assert.equal(
    resolvePublicCategory({
      category: "kozijnafwerking",
      productType: "Kozijnafwerking",
      name: "Milinboard Overzetvensterbank 380 mm",
      slug: "milinboard-overzetvensterbank-380",
      brandSlug: "milinboard",
    }),
    "vensterbanken",
  );
  assert.equal(
    resolvePublicCategory({
      category: "kozijnafwerking",
      productType: "Kozijnafwerking",
      name: "Afdichtingsprofiel PVC 45 mm",
      slug: "afdichtingsprofiel-pvc-45",
      brandSlug: "profex",
    }),
    "kozijnafwerking",
  );
});

test("milin leaves gevelbekleding for kozijnafwerking without a shopify write", () => {
  const summary = KNOWN_BRANDS.find((brand) => brand.slug === "milin")?.summary ?? "";
  assert.equal(summary, "Kunststof afwerkprofielen voor kozijnen van Milin.");
  assert.equal(summary.includes("—"), false);
  assert.equal(summary.includes("–"), false);
  assert.equal(summary.includes("gevel"), false);
  assert.equal(categoryForBrand("gevelbekleding", "milin"), "kozijnafwerking");
  assert.equal(categoryForBrand("dakranden", "milin"), "dakranden");
  assert.equal(categoryForBrand("gevelbekleding", "keralit"), "gevelbekleding");
  assert.equal(
    resolvePublicCategory({
      category: "gevelbekleding",
      productType: "Wandpanelen",
      name: "Volschuim afwerkprofiel 68x8 mm",
      slug: "volschuim-afwerkprofiel-68x8-mm",
      brandSlug: "milin",
    }),
    "kozijnafwerking",
  );
  assert.equal(
    resolvePublicCategory({
      category: "gevelbekleding",
      productType: "Gevelbekleding",
      name: "Siliconenkit 310 ml",
      slug: "siliconenkit-310-ml",
      brandSlug: "milin",
    }),
    "kozijnafwerking",
  );
  assert.equal(
    resolvePublicCategory({
      category: "dakranden",
      productType: "Dakranden",
      name: "Volschuim platpaneel 175x9 mm",
      slug: "volschuim-platpaneel-175x9-mm",
      brandSlug: "milin",
    }),
    "dakranden",
  );
  assert.equal(
    resolvePublicCategory({
      category: "montage",
      productType: "Montage",
      name: "Hoekprofiel 25x25x2,5 mm",
      slug: "hoekprofiel-25x25x2-5-mm",
      brandSlug: "milin",
    }),
    "montage",
  );
  assert.equal(
    resolvePublicCategory({
      category: "hpl-platen",
      productType: "HPL plaat",
      name: "Sandwichpaneel HPL/HPL 3050 x 1150 x 24 mm",
      slug: "sandwichpaneel-hpl-hpl-3050-x-1150-x-24-mm",
      brandSlug: "milin",
    }),
    "sandwichpanelen",
  );
  const mapped = mapShopifyProduct(
    shop({
      handle: "volschuim-afwerkprofiel-68x8-mm",
      title: "Volschuim afwerkprofiel 68x8 mm",
      productType: "Gevelbekleding",
      vendor: "Milin",
    }),
    ["gevelbekleding"],
  );
  assert.equal(mapped?.brandSlug, "milin");
  assert.equal(mapped?.category, "kozijnafwerking");
  assert.equal(mapped?.productType, "Gevelbekleding");
});

test("linerio and wonderboard stay out of the kunststof-gevel catalog", () => {
  assert.equal(KNOWN_BRANDS.some((brand) => brand.slug === "linerio"), false);
  assert.equal(brandLogoSrc("linerio"), undefined);
  assert.equal(matchProductLine("Linerio wandpaneel S 115mm"), undefined);

  const catalog = assembleCatalog(
    [
      shop({
        handle: "linerio-wandpaneel-s-115mm",
        title: "Linerio wandpaneel S 115mm",
        productType: "Wandpanelen",
        vendor: "Linerio",
      }),
      shop({
        handle: "wonderboard-2500x1200x2-3-mm-structuur",
        title: "Wonderboard 2500x1200x2,3 mm structuur",
        productType: "Gevelbekleding",
        vendor: "Milin",
        collections: { nodes: [{ handle: "gevelbekleding" }] },
      }),
      shop({
        handle: "wand-hygienisch",
        title: "Hygienische wandplaat wit",
        productType: "Hygienische wandbekleding",
        vendor: "Milin",
        collections: { nodes: [{ handle: "milin" }] },
      }),
      shop({
        handle: "unipanel-bouwpaneel-185x16mm",
        title: "Unipanel bouwpaneel 185x16mm",
        productType: "Dakranden",
        collections: { nodes: [{ handle: "gevelbekleding" }] },
      }),
      shop({
        handle: "florence-buitenplafond-paneel-250x16-5-mm",
        title: "Florence buitenplafond paneel 250x16,5 mm",
        productType: "Plafondpanelen",
      }),
      shop({
        handle: "keralit-sponningdeel-143",
        title: "Keralit sponningdeel 143 mm",
        productType: "Gevelbekleding",
        vendor: "Keralit",
      }),
    ],
    [],
  );

  const slugs = catalog.products.map((product) => product.slug).sort();
  assert.deepEqual(slugs, [
    "florence-buitenplafond-paneel-250x16-5-mm",
    "keralit-sponningdeel-143",
    "unipanel-bouwpaneel-185x16mm",
  ]);
  assert.equal(catalog.products.find((product) => product.brandSlug === "unipanel")?.category, "dakranden");
  assert.equal(catalog.products.find((product) => product.brandSlug === "florence")?.category, "plafondpanelen");
  assert.equal(catalog.products.find((product) => product.brandSlug === "keralit")?.category, "gevelbekleding");
  assert.equal(catalog.brands.some((brand) => brand.slug === "linerio" || brand.slug === "wonderboard"), false);
  assert.equal(mapShopifyProduct(shop({ handle: "linerio-startprofiel-s-2650x28x12", title: "Linerio startprofiel S" })), null);
});

test("a Hulpstukken product type stays on hulpstukken, a vensterbank title does not", () => {
  assert.equal(categoryFromProductType("Hulpstukken"), "montage");
  assert.equal(categoryFromProductType("Hulpstukken > Hoekprofielen"), "montage");
  assert.equal(categoryFromProductType("Hulpstukken > Toebehoren"), "montage");
  assert.equal(
    inferCategory(
      shop({
        handle: "hoekprofiel-100x20x3-mm-afgerond",
        title: "Hoekprofiel 100x20x3 mm afgerond",
        productType: "Hulpstukken > Afwerkprofielen",
      }),
    ),
    "montage",
  );
  assert.equal(
    inferCategory(
      shop({
        handle: "unifix-primer",
        title: "Unifix primer",
        productType: "Hulpstukken > Dakafwerking",
      }),
    ),
    "montage",
  );
  assert.equal(
    resolvePublicCategory({
      category: "gevelbekleding",
      productType: "Hulpstukken > Gevelbekleding",
      name: "Hoekprofiel 30x20x2 mm",
      slug: "hoekprofiel-30x20x2-mm",
      brandSlug: "overig",
    }),
    "montage",
  );
  assert.equal(
    inferCategory(
      shop({
        handle: "steenlook-vensterbank-eindkap-500-mm",
        title: "Steenlook eindkap 500 mm",
        productType: "Hulpstukken > Eindkappen",
      }),
    ),
    "vensterbanken",
  );
});

test("a Foodcare panel leaves hulpstukken for plafondpanelen and a Foodcare profile stays", () => {
  assert.equal(
    resolvePublicCategory({
      category: "montage",
      productType: "Heering overig",
      name: "Special Foodcare vlakwerkend 200x8mm",
      slug: "special-foodcare-vlakwerkend-200x8mm",
      brandSlug: "heering",
    }),
    "plafondpanelen",
  );
  assert.equal(
    inferCategory(
      shop({
        handle: "special-foodcare-vlakwerkend-200x8mm",
        title: "Special Foodcare vlakwerkend 200x8mm",
        productType: "Heering overig",
      }),
    ),
    "plafondpanelen",
  );
  assert.equal(
    resolvePublicCategory({
      category: "montage",
      productType: "Kunststof profielen",
      name: "Foodcare startprofiel 8mm",
      slug: "foodcare-startprofiel-8mm",
      brandSlug: "heering",
    }),
    "montage",
  );
  assert.equal(
    inferCategory(
      shop({
        handle: "hoekpaneel-143-mm",
        title: "Hoekpaneel 143 mm",
        productType: "Hulpstukken > Hoekprofielen",
      }),
    ),
    "montage",
  );
  assert.equal(
    resolvePublicCategory({
      category: "montage",
      productType: "Hygienische wandbekleding",
      name: "Foodcare paneel massief 200x8mm",
      slug: "foodcare-paneel-massief-200x8mm",
      brandSlug: "heering",
    }),
    "plafondpanelen",
  );
});
