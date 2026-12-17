import type { ReactNode } from "react";

import { site } from "@/lib/site";

export function LegalPage({
  kicker,
  title,
  intro,
  children,
}: {
  kicker: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <article className="container-kg max-w-3xl py-12 sm:py-16">
      <p className="kicker">{kicker}</p>
      <h1 className="mt-2">{title}</h1>
      <p className="mt-4 text-[var(--color-text-soft)]">{intro}</p>
      <div className="mt-10 space-y-8 overflow-x-auto text-[15px] leading-[1.6] text-kg-text-2 [&_h2]:text-[22px] [&_h2]:font-bold [&_h2]:tracking-[-0.03em] [&_h2]:text-kg-navy [&_li]:mt-1 [&_table]:min-w-[40rem] [&_table]:border-collapse [&_td]:border [&_td]:border-kg-lijn [&_td]:p-2 [&_td]:align-top [&_th]:border [&_th]:border-kg-lijn [&_th]:bg-kg-kalk [&_th]:p-2 [&_th]:text-left [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
      <p className="mt-12 border border-kg-lijn bg-white p-4 font-mono text-[13px] text-kg-text-2">
        {site.company}, {site.officeAddress}. KvK {site.kvk}, btw {site.btw}.{" "}
        <a href={site.emailHref}>{site.email}</a>, <a href={site.phoneHref}>{site.phone}</a>. Showroom, afhaalpunt en
        retouradres (alleen op afspraak): {site.address}.
      </p>
    </article>
  );
}
