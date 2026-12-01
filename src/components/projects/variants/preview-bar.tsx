import Link from "next/link";

import { cn } from "@/lib/utils";

const links = [
  { id: "a", href: "/projecten/variant-a", label: "A Foto" },
  { id: "b", href: "/projecten/variant-b", label: "B Offerte" },
  { id: "c", href: "/projecten/variant-c", label: "C Verhaal" },
] as const;

export function PreviewBar({ current }: { current: "a" | "b" | "c" }) {
  return (
    <div className="border-b border-kg-lijn bg-kg-kalk">
      <div className="container-kg flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[13px] text-kg-text-2">
          Voorbeeld, niet geïndexeerd. Live pagina: <Link href="/projecten">/projecten</Link>
        </p>
        <nav aria-label="Voorbeelden" className="flex flex-wrap gap-x-5 gap-y-2">
          {links.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              aria-current={link.id === current ? "page" : undefined}
              className={cn(
                "font-mono text-[13px] no-underline hover:text-kg-navy hover:underline",
                link.id === current ? "text-kg-navy underline decoration-kg-navy underline-offset-4" : "text-kg-text-2",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
