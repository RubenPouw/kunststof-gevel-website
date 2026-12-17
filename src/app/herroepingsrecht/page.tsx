import type { Metadata } from "next";

import { WithdrawalForm } from "@/app/herroepingsrecht/form";
import { html } from "@/content/legal/03-herroeping-retourneren";
import { LegalHtml, PdfButton } from "@/components/legal/document";
import { LegalPage } from "@/components/legal/prose";

export const metadata: Metadata = {
  title: "Herroepingsrecht",
  description: "Bedenktijd van 14 dagen voor consumenten, met het modelformulier voor herroeping.",
  alternates: { canonical: "/herroepingsrecht" },
};

export default function WithdrawalPage() {
  return (
    <LegalPage
      kicker="Bedenktijd"
      title="Herroepingsrecht en retourneren"
      intro="Voor consumenten. Zakelijke klanten volgen artikel B5 van de voorwaarden voor zakelijke klanten."
    >
      <PdfButton href="/downloads/modelformulier-herroeping-kunststof-gevel.pdf">
        Download het modelformulier als PDF
      </PdfButton>
      <LegalHtml html={html} />
      <section>
        <h2>Webformulier</h2>
        <p className="mt-3">
          U kunt de herroeping ook hier invullen. Het formulier hierboven en de pdf blijven gelden.
        </p>
        <WithdrawalForm />
      </section>
    </LegalPage>
  );
}
