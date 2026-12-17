import type { Metadata } from "next";

import { html } from "@/content/legal/02-algemene-voorwaarden-zakelijk";
import { LegalHtml, PdfButton } from "@/components/legal/document";
import { LegalPage } from "@/components/legal/prose";

export const metadata: Metadata = {
  title: "Algemene voorwaarden zakelijke klanten",
  description:
    "Algemene voorwaarden van Pouw Online Group B.V. voor zakelijke klanten, versie 14 december 2026.",
  alternates: { canonical: "/algemene-voorwaarden-zakelijk" },
};

export default function BusinessTermsPage() {
  return (
    <LegalPage
      kicker="Voorwaarden"
      title="Algemene voorwaarden zakelijke klanten"
      intro="Versie 14 december 2026. Deze voorwaarden gelden voor zakelijke klanten."
    >
      <PdfButton href="/downloads/algemene-voorwaarden-zakelijk-kunststof-gevel-2026-12-14.pdf">
        Download als pdf
      </PdfButton>
      <LegalHtml html={html} />
    </LegalPage>
  );
}
