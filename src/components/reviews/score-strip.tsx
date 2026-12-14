import { GoogleReviewsLink } from "@/components/reviews/google-line";
import { GoogleMark } from "@/components/reviews/google-mark";
import { ReviewStars } from "@/components/reviews/stars";
import { buttonVariants } from "@/components/ui/button";
import { GOOGLE_REVIEW_STAT, TRUSTINDEX_PROFILE_URL, TRUSTINDEX_REVIEW_STAT, WEBWINKELKEUR_PROFILE_URL } from "@/lib/reviews/config";
import { googleReviewScoreText, trustindexBadgeText, webwinkelkeurBadgeText, webwinkelkeurFootnote } from "@/lib/reviews/format";
import { cn } from "@/lib/utils";

export type WebwinkelkeurScore = { average: number; amount: number };

const sourceBadgeClass =
  "inline-flex max-w-full items-center gap-1.5 border border-kg-lijn bg-white px-2 py-1 text-[13px] leading-tight text-kg-text-2 no-underline hover:text-kg-navy hover:underline";

function SourceBadge({
  href,
  iconSrc,
  label,
  ariaLabel,
}: {
  href: string;
  iconSrc: string;
  label: string;
  ariaLabel?: string;
}) {
  return (
    <a href={href} target="_blank" rel="noopener" aria-label={ariaLabel} className={sourceBadgeClass}>
      <img src={iconSrc} alt="" width={18} height={18} className="size-[18px] shrink-0" />
      <span>{label}</span>
    </a>
  );
}

/** Variant C: Google first and large. WebwinkelKeur en Trustindex als compacte badges. */
export function ReviewScoreStrip({
  webwinkelkeur,
  compact = false,
}: {
  webwinkelkeur: WebwinkelkeurScore | null;
  compact?: boolean;
}) {
  const score = googleReviewScoreText();
  const count = GOOGLE_REVIEW_STAT.count;
  if (compact) {
    return (
      <section className="border-y border-kg-lijn bg-white" aria-label="Google reviews">
        <div className="container-kg flex flex-wrap items-center gap-x-3 gap-y-1 py-1.5 text-[13px] leading-none">
          <GoogleReviewsLink
            label={`Google ${score}, ${count} reviews`}
            className="inline-flex items-center gap-1.5 text-inherit no-underline hover:underline"
          >
            <ReviewStars rating={GOOGLE_REVIEW_STAT.rating} tone="signal" size={14} label={`${score} van 5`} />
            <span className="text-[15px] font-medium tracking-[-0.02em]">{score}</span>
            <span className="font-mono text-kg-text-2">{count} reviews</span>
          </GoogleReviewsLink>
          <GoogleReviewsLink className="font-medium underline">Lees alle reviews</GoogleReviewsLink>
          {webwinkelkeur ? (
            <a
              href={WEBWINKELKEUR_PROFILE_URL}
              target="_blank"
              rel="noopener"
              aria-label={webwinkelkeurFootnote(webwinkelkeur.average, webwinkelkeur.amount)}
              className="inline-flex items-center gap-1 text-kg-text-2 no-underline hover:text-kg-navy hover:underline"
            >
              <img src="/keurmerken/webwinkelkeur.png" alt="" width={16} height={16} className="size-4 shrink-0" />
              <span>{webwinkelkeurBadgeText(webwinkelkeur.average, webwinkelkeur.amount)}</span>
            </a>
          ) : null}
          <a
            href={TRUSTINDEX_PROFILE_URL}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1 text-kg-text-2 no-underline hover:text-kg-navy hover:underline"
          >
            <img src="/keurmerken/trustindex.png" alt="" width={16} height={16} className="size-4 shrink-0" />
            <span>{trustindexBadgeText(TRUSTINDEX_REVIEW_STAT)}</span>
          </a>
        </div>
      </section>
    );
  }
  return (
    <section className="border-y border-kg-lijn bg-white" aria-label="Google reviews">
      <div className="container-kg py-4 sm:py-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <GoogleReviewsLink
            label={`Google ${score}, ${count} reviews`}
            className="inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-2 text-inherit no-underline hover:no-underline"
          >
            <GoogleMark />
            <span className="text-[16px] font-medium">Google</span>
            <span className="text-[28px] leading-none font-medium tracking-[-0.03em] sm:text-[32px]">{score}</span>
            <ReviewStars rating={GOOGLE_REVIEW_STAT.rating} tone="signal" size={18} label={`${score} van 5`} />
            <span className="font-mono text-[14px] text-kg-text-2">{count} reviews</span>
          </GoogleReviewsLink>
          <GoogleReviewsLink
            className={cn(
              buttonVariants({ variant: "primary", size: "sm" }),
              "w-full no-underline hover:no-underline sm:w-auto",
            )}
          >
            Lees alle reviews
          </GoogleReviewsLink>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-kg-lijn pt-3">
          {webwinkelkeur ? (
            <SourceBadge
              href={WEBWINKELKEUR_PROFILE_URL}
              iconSrc="/keurmerken/webwinkelkeur.png"
              label={webwinkelkeurBadgeText(webwinkelkeur.average, webwinkelkeur.amount)}
              ariaLabel={webwinkelkeurFootnote(webwinkelkeur.average, webwinkelkeur.amount)}
            />
          ) : null}
          <SourceBadge
            href={TRUSTINDEX_PROFILE_URL}
            iconSrc="/keurmerken/trustindex.png"
            label={trustindexBadgeText(TRUSTINDEX_REVIEW_STAT)}
          />
        </div>
      </div>
    </section>
  );
}
