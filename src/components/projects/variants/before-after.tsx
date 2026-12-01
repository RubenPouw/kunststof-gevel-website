"use client";

import Image from "next/image";
import { useState } from "react";

import type { ArchivePhoto } from "@/components/projects/variants/catalog";

export function BeforeAfter({
  after,
  caption,
}: {
  after: ArchivePhoto;
  caption: string;
}) {
  const [pos, setPos] = useState(34);

  return (
    <figure>
      <div className="relative aspect-[4/3] overflow-hidden bg-kg-kalk bevel-24 sm:aspect-[16/9]">
        <div
          className="absolute inset-0 grid place-items-center px-6"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, transparent, transparent 10px, rgb(27 40 56 / 0.06) 10px, rgb(27 40 56 / 0.06) 11px)",
          }}
        >
          <p className="max-w-[14rem] bg-kg-kalk px-3 py-2 text-center font-mono text-[13px] leading-snug text-kg-navy">
            Voor-foto ontbreekt in het archief
          </p>
        </div>
        <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
          <Image
            src={after.src}
            alt={after.alt}
            fill
            sizes="(min-width: 1024px) 1100px, 100vw"
            className="object-cover"
            style={{ objectPosition: after.position }}
          />
        </div>
        <div className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-kg-navy" style={{ left: `${pos}%` }} />
        <div
          className="pointer-events-none absolute top-1/2 z-10 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center bg-kg-navy"
          style={{ left: `${pos}%` }}
          aria-hidden
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M6 4 2 9l4 5M12 4l4 5-4 5" stroke="#FFD400" strokeWidth="1.6" />
          </svg>
        </div>
        <span className="pointer-events-none absolute top-3 left-3 z-10 bg-kg-kalk px-2 py-1 font-mono text-[12px] text-kg-navy">
          Voor
        </span>
        <span className="pointer-events-none absolute top-3 right-3 z-10 bg-kg-navy px-2 py-1 font-mono text-[12px] text-kg-kalk">
          Na
        </span>
        <label className="absolute inset-0 z-20">
          <span className="sr-only">Schuif tussen de lege voor-foto en de na-foto</span>
          <input
            type="range"
            min={12}
            max={88}
            value={pos}
            onChange={(event) => setPos(Number(event.target.value))}
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            aria-valuemin={12}
            aria-valuemax={88}
            aria-valuenow={pos}
            aria-valuetext={`Na-foto ${pos} procent zichtbaar, voor-foto leeg`}
          />
        </label>
      </div>
      <figcaption className="mt-4 max-w-2xl text-[15px] leading-normal text-kg-text-2">
        {caption} Links staat een leeg vak, want een foto van de oude gevel zit niet in het archief. Rechts is de gevel na plaatsing.
      </figcaption>
    </figure>
  );
}
