import type { Metadata } from "next";

import { QuickOrderForm } from "@/components/zakelijk/quick-order-form";
import { listProducts } from "@/lib/catalog";
import { quickOrderCatalog } from "@/lib/catalog/quick-order";

export const metadata: Metadata = {
  title: "Snelbestellen",
  description: "Zoek op artikelnummer of naam en zet meerdere regels in één keer in de winkelwagen.",
  alternates: { canonical: "/zakelijk/snelbestellen" },
};

export default async function SnelbestellenPage() {
  const items = quickOrderCatalog(await listProducts());
  return (
    <div className="container-kg max-w-3xl py-12 sm:py-16">
      <h1>Snelbestellen</h1>
      <p className="mt-3 text-[16px]">Zoek op artikelnummer of naam, of plak regels als SKU;aantal.</p>
      <QuickOrderForm items={items} />
    </div>
  );
}
