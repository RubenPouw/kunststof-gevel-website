"use client";

import Image from "next/image";
import type { CSSProperties } from "react";

import { Bevel } from "@/components/brand/section-head";
import type { ProductImage } from "@/lib/catalog/types";
import { isShopifyImage, shopifyImageLoader } from "@/lib/shopify/image";
import { cn } from "@/lib/utils";

function pictureAlt(imageAlt: string | undefined, fallback: string) {
  const value = imageAlt?.trim() ?? "";
  if (!value || /https?:\/\//i.test(value) || /^www\./i.test(value)) return fallback;
  return value;
}

/** Product photo on white (Shopify packshots are shot on white), or a flat colour tile without one. */
export function ProductPhoto({
  image,
  alt,
  sizes,
  fallback = "#C9C4B8",
  bevel = 16,
  priority = false,
  fit = "contain",
  className,
  imageClassName,
}: {
  image?: ProductImage;
  alt: string;
  sizes: string;
  fallback?: string;
  bevel?: 8 | 16 | 24 | null;
  priority?: boolean;
  /** Packshots stay contained. Category photos cover the bevel. */
  fit?: "contain" | "cover";
  className?: string;
  imageClassName?: string;
}) {
  const style: CSSProperties = image
    ? { background: "repeating-linear-gradient(90deg,#C9C4B8 0 10px,#D9D5CB 10px 20px)" }
    : { background: fallback };
  const content = image ? (
    <Image
      src={image.url}
      alt={pictureAlt(image.alt, alt)}
      fill
      sizes={sizes}
      priority={priority}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      loader={isShopifyImage(image.url) ? shopifyImageLoader : undefined}
      className={cn("bg-white", fit === "cover" ? "object-cover" : "object-contain", imageClassName)}
    />
  ) : null;
  const classes = cn("relative overflow-hidden", className);

  if (bevel === null) {
    return (
      <div className={classes} style={style}>
        {content}
      </div>
    );
  }
  return (
    <Bevel size={bevel} className={classes} style={style}>
      {content}
    </Bevel>
  );
}
