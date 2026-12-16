import type { Metadata } from "next";

import { html } from "@/content/legal/05-klachten";
import { LegalHtml } from "@/components/legal/document";
import { LegalPage } from "@/components/legal/prose";

export const metadata: Metadata = {
  title: "Klachtenprocedure",
  description: "Zo meldt u een klacht. Wij reageren binnen 14 dagen. WebwinkelKeur en de rechter blijven open.",
  alternates: { canonical: "/klachtenprocedure" },
};

export default function ComplaintsPage() {
  return (
    <LegalPage
      kicker="Klacht"
      title="Klachtenprocedure"
      intro="Bent u niet tevreden? Laat het ons weten. Wij lossen het graag samen met u op."
    >
      <LegalHtml html={html} />
    </LegalPage>
  );
}
