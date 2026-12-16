"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Logo } from "@/components/brand/logo";
import { FooterSocial } from "@/components/footer-social";
import { ReviewScoreStrip, type WebwinkelkeurScore } from "@/components/reviews/score-strip";
import { footerColumns, legalNav, site } from "@/lib/site";

export function SiteFooter({ webwinkelkeur = null }: { webwinkelkeur?: WebwinkelkeurScore | null }) {
  const pathname = usePathname() ?? "/";
  if (pathname === "/afrekenen" || pathname.startsWith("/afrekenen/")) return null;
  return (
    <footer className="mt-auto print:hidden">
      <ReviewScoreStrip webwinkelkeur={webwinkelkeur} />
      <div className="bg-kg-navy text-kg-grind">
      <div className="h-1.5" style={{ background: "var(--gradient-signal)" }} />
      <div className="container-kg grid gap-10 py-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.15fr)] lg:gap-5">
        <div>
          <Logo size={20} tone="dark" lockup href="/" />
          <p className="mt-4 max-w-sm text-[15px] text-kg-grind">
            Nooit meer schilderen. Vervang hout door kunststof.
          </p>
          <div className="mt-4 font-mono text-[13px] leading-[1.6] text-kg-grind">
            <p>Kunststof-gevel.nl is een handelsnaam van {site.company}.</p>
            <p className="mt-2">{site.officeAddress}</p>
            <p className="mt-2">
              KvK {site.kvk} · Btw {site.btw}
            </p>
            <p className="mt-2">
              Telefoon <a href={site.phoneHref} className="text-[20px] text-kg-kalk no-underline hover:underline">{site.phone}</a>
              {" · "}
              WhatsApp <a href={site.whatsapp} className="text-kg-kalk no-underline hover:underline">{site.mobileDisplay}</a>
            </p>
            <p className="mt-2">
              E-mail{" "}
              <a href={site.emailHref} className="text-kg-kalk no-underline hover:underline">
                {site.email}
              </a>
            </p>
            <p className="mt-2">IBAN NL20 INGB 0007 3215 11</p>
            <p className="mt-3">
              Showroom, afhaalpunt en retouradres (alleen op afspraak, ma t/m vr 08:00 - 17:00):
              <br />
              <Link href="/showroom" className="text-kg-kalk no-underline hover:underline">
                {site.address}
              </Link>
            </p>
          </div>
          <FooterSocial />
        </div>
        {footerColumns.map((column) => (
          <div key={column.title}>
            <p className="border-b border-[var(--kg-line-dark)] pb-2 font-mono text-[13px] text-kg-grind">
              {column.title}
            </p>
            <ul className="mt-4 space-y-2 text-[15px]">
              {column.links.map((item) => (
                <li key={`${item.href}-${item.label}`}>
                  <Link
                    href={item.href}
                    className="text-kg-kalk no-underline transition-colors duration-150 hover:text-white hover:no-underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="border-b border-[var(--kg-line-dark)] pb-2 font-mono text-[13px] text-kg-grind">Voorwaarden</p>
          <ul className="mt-4 space-y-2 text-[15px]">
            {legalNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-kg-kalk no-underline transition-colors duration-150 hover:text-white hover:no-underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container-kg flex flex-col gap-4 border-t border-[var(--kg-line-dark)] py-4 pb-8 font-mono text-[13px] text-kg-grind sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 Pouw Online Group B.V. · Kunststof-gevel.nl</p>
        <button
          type="button"
          id="cookie-instellingen"
          className="text-left text-kg-kalk underline"
          onClick={() => window.dispatchEvent(new Event("kg-consent-open"))}
        >
          Cookie-instellingen
        </button>
      </div>
      </div>
    </footer>
  );
}
