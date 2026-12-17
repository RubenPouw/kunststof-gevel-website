import assert from "node:assert/strict";
import test from "node:test";

import { productDescriptionView, stripBannedBrands } from "../src/lib/catalog/description-view.ts";

test("a feed dump becomes a spec table and drops banned brand names", () => {
  const view = productDescriptionView({
    description:
      "Stevig afwerkprofiel voor de dagkant. Product: Milin dagkant. Merk: Milin Productlijn: Sponning SKU: MIL-12 Materiaal: PVC Dikte: 10 mm",
    workingWidthMm: 150,
    length: "6000 mm",
    colors: ["antraciet"],
    brand: "Milin",
    skus: ["MIL-12"],
    categoryName: "Kozijnafwerking",
  });

  assert.equal(view.prose.includes("Product:"), false);
  assert.equal(/merk\s*:/i.test(`${view.prose} ${view.rows.map((row) => `${row.label}: ${row.value}`).join(" ")}`), false);
  assert.equal(view.rows.some((row) => row.label === "Product"), false);
  assert.equal(view.rows.some((row) => row.label === "Merk"), false);
  assert.equal(view.rows.some((row) => row.label === "SKU"), false);
  assert.ok(view.rows.some((row) => row.label === "Artikelnummer" && row.value.includes("MIL-12")));
  assert.ok(view.rows.some((row) => row.label === "Werkende breedte"));
  assert.ok(view.rows.some((row) => row.label === "Lengte"));
  assert.equal(stripBannedBrands("Merk Milin").toLowerCase().includes("milin"), false);
  assert.match(view.prose, /Stevig afwerkprofiel/);
});
