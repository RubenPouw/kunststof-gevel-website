import type { Metadata } from "next";
import Link from "next/link";

import { html } from "@/content/legal/04-verzenden-levertijden";
import { LegalHtml } from "@/components/legal/document";
import { LegalPage } from "@/components/legal/prose";
import { BE_LEAD_PATH } from "@/lib/be-lead";

export const metadata: Metadata = {
  title: "Verzenden en levertijden",
  description:
    "Levering in Nederland, België op aanvraag. Producten op voorraad binnen 3 werkdagen na betaling, kozijnen binnen 4 weken.",
  alternates: { canonical: "/verzenden-retour" },
};

export default function ShippingPage() {
  return (
    <LegalPage
      kicker="Levering"
      title="Verzenden, levertijden en afhalen"
      intro="Wij leveren in Nederland. Levering in België kan alleen op aanvraag."
    >
      <LegalHtml html={html} />
      <p className="mt-6 text-[15px]">
        <Link href={BE_LEAD_PATH}>Levering in België</Link> kan alleen op aanvraag.
      </p>
    </LegalPage>
  );
}
