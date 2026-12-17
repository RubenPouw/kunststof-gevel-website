import type { Metadata } from "next";

import { html } from "@/content/legal/01-algemene-voorwaarden";
import { LegalHtml, PdfButton } from "@/components/legal/document";
import { LegalPage } from "@/components/legal/prose";

export const metadata: Metadata = {
  title: "Algemene voorwaarden",
  description:
    "Algemene voorwaarden van Pouw Online Group B.V. voor consumenten, versie 14 december 2026. Deel A algemeen, deel B levering van materiaal, deel C montage.",
  alternates: { canonical: "/algemene-voorwaarden" },
};

export default function TermsPage() {
  return (
    <LegalPage
      kicker="Voorwaarden"
      title="Algemene voorwaarden"
      intro="Versie 14 december 2026. Deze voorwaarden gelden voor consumenten."
    >
      <PdfButton href="/downloads/algemene-voorwaarden-consument-kunststof-gevel-2026-12-14.pdf">
        Download als pdf
      </PdfButton>
      <LegalHtml html={html} />
    </LegalPage>
  );
}
