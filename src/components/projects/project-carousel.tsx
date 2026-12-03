"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export type ProjectSlide = {
  src: string;
  alt: string;
  position: string;
  title: string;
  brand: string;
  href: string;
};

const INTERVAL_MS = 6000;

export function ProjectCarousel({ slides }: { slides: ProjectSlide[] }) {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);
  const [hidden, setHidden] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const count = slides.length;
  const running = autoplay && !paused && !hold && !hidden && count > 1;
  const current = slides[index];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setAutoplay(!media.matches);
    apply();
    media.addEventListener("change", apply);
    const onHide = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      media.removeEventListener("change", apply);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setIndex((value) => (value + 1) % count);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [running, count, index]);

  function go(next: number) {
    if (count < 1) return;
    setIndex((next + count) % count);
  }

  if (!current) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Projectfoto's"
      className="container-kg"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHold(false);
      }}
    >
      <div
        className="relative"
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          if ((event.target as HTMLElement).closest("button")) return;
          start.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={(event) => {
          const origin = start.current;
          start.current = null;
          if (!origin || (event.target as HTMLElement).closest("button")) return;
          const dx = event.clientX - origin.x;
          const dy = event.clientY - origin.y;
          if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
          go(index + (dx < 0 ? 1 : -1));
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
      >
        <div className="overflow-hidden bevel-24">
          <div
            className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {slides.map((slide, slideIndex) => (
              <div
                key={`${slide.src}-${slideIndex}`}
                className="w-full shrink-0"
                aria-hidden={slideIndex !== index}
              >
                <div className="relative h-[148px] bg-kg-kalk sm:h-[180px] lg:h-[210px]">
                  <Image
                    src={slide.src}
                    alt={slideIndex === index ? slide.alt : ""}
                    fill
                    priority={slideIndex === 0}
                    sizes="(min-width: 1024px) 1100px, 100vw"
                    className="object-cover"
                    style={{ objectPosition: slide.position }}
                    draggable={false}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        {count > 1 ? (
          <>
            <CarouselButton className="left-3" label="Vorige projectfoto" onClick={() => go(index - 1)}>
              <Chevron direction="left" />
            </CarouselButton>
            <CarouselButton className="right-3" label="Volgende projectfoto" onClick={() => go(index + 1)}>
              <Chevron direction="right" />
            </CarouselButton>
          </>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="min-w-0 text-[15px]">
          <span className="sr-only">
            Foto {index + 1} van {count}.{" "}
          </span>
          <Link href={current.href} className="font-medium">
            {current.title}
          </Link>
          <span className="mt-1 block font-mono text-[13px] text-kg-text-2">{current.brand}</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap" role="group" aria-label="Kies een projectfoto">
            {slides.map((slide, slideIndex) => (
              <button
                key={`${slide.src}-dot-${slideIndex}`}
                type="button"
                aria-label={`Foto ${slideIndex + 1}: ${slide.title}`}
                aria-current={slideIndex === index ? "true" : undefined}
                onClick={() => go(slideIndex)}
                className="grid h-11 w-8 place-items-center"
              >
                <span
                  className={cn("block h-0.5 w-5", slideIndex === index ? "h-1 bg-kg-navy" : "bg-kg-grind")}
                  aria-hidden
                />
              </button>
            ))}
          </div>
          {count > 1 ? (
            <button
              type="button"
              aria-pressed={paused || !autoplay}
              onClick={() => setPaused((value) => !value)}
              className="h-11 border border-kg-navy px-3 font-mono text-[13px]"
            >
              {paused || !autoplay ? "Afspelen" : "Pauze"}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function CarouselButton({
  className,
  label,
  onClick,
  children,
}: {
  className?: string;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center bg-kg-navy text-kg-kalk",
        className,
      )}
    >
      {children}
    </button>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d={direction === "left" ? "M11 4 6 9l5 5" : "M7 4l5 5-5 5"}
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}
