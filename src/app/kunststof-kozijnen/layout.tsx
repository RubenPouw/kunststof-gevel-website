import type { ReactNode } from "react";

/**
 * De chatknop zit vast rechtsonder: 64 px op een smal scherm, 72 px vanaf 1024 px,
 * 24 px van de rechterrand. Op een smal scherm houdt deze ruimte de tekst uit die hoek.
 */
export default function KozijnenLayout({ children }: { children: ReactNode }) {
  return <div className="max-sm:pr-24 max-sm:pb-28">{children}</div>;
}
