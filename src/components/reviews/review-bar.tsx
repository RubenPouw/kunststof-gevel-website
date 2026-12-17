import { ReviewScoreStrip } from "@/components/reviews/score-strip";
import { formatDutchScore, googleReviewScoreText } from "@/lib/reviews/format";
import { getWebwinkelkeurScore } from "@/lib/reviews/read";

/** Full-width variant C bar. Google totals come from GOOGLE_REVIEW_STAT. `mobileLine` is the one-line bar under 768px on category pages. */
export async function ReviewBar({ mobileLine = false }: { mobileLine?: boolean }) {
  const webwinkelkeur = await getWebwinkelkeurScore();
  return <ReviewScoreStrip webwinkelkeur={webwinkelkeur} mobileLine={mobileLine} />;
}

/** One line under the homepage hero on a phone. */
export async function ReviewOneLine() {
  const webwinkelkeur = await getWebwinkelkeurScore();
  const wwk = webwinkelkeur ? formatDutchScore(webwinkelkeur.average) : null;
  return (
    <p className="container-kg pb-2 font-mono text-[13px] text-kg-navy md:hidden">
      {wwk ? `WebwinkelKeur ${wwk} · ` : ""}Google {googleReviewScoreText()}
    </p>
  );
}
