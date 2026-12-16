"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { uspForMobile, uspForPath, uspMobileValue } from "@/lib/usp";

export function FactsStrip({
  articleCount,
}: {
  articleCount?: number;
}) {
  const pathname = usePathname() ?? "/";
  if (pathname === "/afrekenen" || pathname.startsWith("/afrekenen/")) return null;
  const items = uspForPath(pathname).map((item, index) =>
    index === 0 && articleCount ? { ...item, k: String(articleCount) } : item,
  );
  const mobile = new Set(uspForMobile(items));

  return (
    <div className="bevel-24 print:hidden" style={{ background: "var(--gradient-signal)" }}>
      <div className="container-kg flex flex-wrap gap-x-6 gap-y-2 py-3.5 font-mono text-[13px] text-kg-navy sm:text-[14px]">
        {items.map((item) => {
          const onMobile = mobile.has(item);
          const short = uspMobileValue(item);
          const oneLine = onMobile && short !== item.v;
          const className = onMobile
            ? `max-w-full${oneLine ? " max-md:whitespace-nowrap" : ""}`
            : "max-w-full max-md:hidden";
          const body = (
            <>
              <b className="font-bold">{item.k}</b>
              {oneLine ? (
                <>
                  <span className="md:hidden"> {short}</span>
                  <span className="max-md:hidden"> {item.v}</span>
                </>
              ) : (
                <> {item.v}</>
              )}
            </>
          );
          if (item.href) {
            return (
              <Link
                key={`${item.k}-${item.v}`}
                href={item.href}
                className={`${className} text-inherit no-underline hover:underline`}
              >
                {body}
              </Link>
            );
          }
          return (
            <span key={`${item.k}-${item.v}`} className={className}>
              {body}
            </span>
          );
        })}
      </div>
    </div>
  );
}
