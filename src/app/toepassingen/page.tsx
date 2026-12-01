import type { Metadata } from "next";
import Link from "next/link";

import { toepassingen } from "@/data/toepassingen";

export const metadata: Metadata = {
  title: "Toepassingen van kunststof gevelbekleding",
  description: "Dakkapel, dakrand, chalet of schuur, en uitbouw. Per toepassing de passende panelen en projecten.",
  alternates: { canonical: "/toepassingen" },
};

export default function ToepassingenPage() {
  return (
    <div className="container-kg py-12">
      <p className="font-mono text-[13px] text-kg-text-2">Toepassingen</p>
      <h1 className="mt-3 max-w-[16ch] text-[34px] leading-[1.05] font-medium tracking-[-0.04em] sm:text-[44px]">
        Waar u de gevel voor gebruikt
      </h1>
      <p className="mt-4 max-w-xl text-[16px] leading-[1.6] text-kg-text-2">
        Vier toepassingen, elk met de panelen die daarbij passen en de projecten die we al plaatsten.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {toepassingen.map((page) => (
          <li key={page.slug} className="border border-kg-lijn bg-white p-5">
            <h2 className="text-[22px] font-medium">
              <Link href={`/toepassingen/${page.slug}`}>{page.heading}</Link>
            </h2>
            <p className="mt-2 text-[15px] leading-[1.5] text-kg-text-2">{page.intro[0]}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
