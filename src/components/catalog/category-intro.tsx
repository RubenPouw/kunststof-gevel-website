"use client";

import { useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/** Full intro stays in the HTML. Only the visual box is clamped. */
export function CategoryIntro({ text, className }: { text: string; className?: string }) {
  const introId = useId();
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(text.length > 110);

  useEffect(() => {
    const node = ref.current;
    if (!node || open) return;
    const measure = () => setOverflows(node.scrollHeight > node.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [open, text]);

  return (
    <div className={className ?? "mt-1.5 max-w-3xl"}>
      <p
        id={introId}
        ref={ref}
        className={cn(
          "text-[15px] leading-snug text-kg-text-2",
          open ? "" : "line-clamp-1 sm:line-clamp-2",
        )}
      >
        {text}
      </p>
      {overflows || open ? (
        <button
          type="button"
          className="mt-0.5 text-[14px] font-medium text-kg-navy underline"
          aria-expanded={open}
          aria-controls={introId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Lees minder" : "Lees meer"}
        </button>
      ) : null}
    </div>
  );
}
