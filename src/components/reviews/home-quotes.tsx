"use client";

import Link from "next/link";
import { useState } from "react";

import { SectionHead } from "@/components/brand/section-head";
import { ReviewStars } from "@/components/reviews/stars";
import { formatReviewDate } from "@/lib/reviews/format";
import type { PublicReview } from "@/lib/reviews/read";

export function HomeQuotes({ reviews }: { reviews: PublicReview[] }) {
  const quotes = reviews.filter((review) => review.text.trim()).slice(0, 3);
  if (!quotes.length) return null;
  return (
    <section className="container-kg section-kg">
      <SectionHead
        title="Reviews"
        aside={
          <Link href="/reviews" className="no-underline hover:underline">
            Alle reviews
          </Link>
        }
      />
      <ul className="grid items-start gap-12 lg:grid-cols-3 lg:gap-16">
        {quotes.map((review) => (
          <QuoteCard key={review.id} review={review} />
        ))}
      </ul>
    </section>
  );
}

function QuoteCard({ review }: { review: PublicReview }) {
  const [open, setOpen] = useState(false);
  const long = review.text.length > 180;
  return (
    <li>
      <p className="font-mono text-[13px] text-kg-text-2">
        {review.authorName}
        {formatReviewDate(review.createdAt) ? ` · ${formatReviewDate(review.createdAt)}` : ""}
      </p>
      <div className="mt-3">
        <ReviewStars rating={review.rating} />
      </div>
      <blockquote className={`mt-4 text-[17px] leading-[1.65] ${open ? "" : "line-clamp-4"}`}>{review.text}</blockquote>
      {long ? (
        <button
          type="button"
          className="mt-2 font-mono text-[13px] text-kg-navy underline"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Minder" : "Lees verder"}
        </button>
      ) : null}
    </li>
  );
}