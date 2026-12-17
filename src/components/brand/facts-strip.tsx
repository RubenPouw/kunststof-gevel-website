"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { uspForPath, uspMobileValue, type UspItem } from "@/lib/usp";

function ItemText({ item, short }: { item: UspItem; short?: string }) {
  const value = short ?? item.v;
  const body = (
    <>
      <b className="font-bold">{item.k}</b> {value}
    </>
  );
  if (item.href) {
    return (
      <Link href={item.href} className="text-inherit no-underline hover:underline">
        {body}
      </Link>
    );
  }
  return <span>{body}</span>;
}

export function FactsStrip({
  articleCount,
}: {
  articleCount?: number;
}) {
  const pathname = usePathname() ?? "/";
  const hidden = pathname === "/afrekenen" || pathname.startsWith("/afrekenen/");
  const [index, setIndex] = useState(0);
  const [reduce, setReduce] = useState(false);
  const items = uspForPath(pathname).map((item, itemIndex) =>
    itemIndex === 0 && articleCount ? { ...item, k: String(articleCount) } : item,
  );
  const current = items[index % Math.max(items.length, 1)] ?? items[0];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduce || items.length < 2) return;
    const timer = window.setInterval(() => setIndex((value) => value + 1), 4000);
    return () => window.clearInterval(timer);
  }, [items.length, reduce]);

  if (hidden) return null;

  return (
    <div className="bevel-24 print:hidden" style={{ background: "var(--gradient-signal)" }}>
      <div className="container-kg hidden flex-wrap gap-x-6 gap-y-2 py-3.5 font-mono text-[13px] text-kg-navy sm:text-[14px] md:flex">
        {items.map((item) => (
          <span key={`${item.k}-${item.v}`} className="max-w-full">
            <ItemText item={item} />
          </span>
        ))}
      </div>
      {current ? (
        <div className="container-kg flex h-10 items-center overflow-hidden font-mono text-[13px] whitespace-nowrap text-kg-navy md:hidden">
          <ItemText item={current} short={uspMobileValue(current)} />
        </div>
      ) : null}
    </div>
  );
}
