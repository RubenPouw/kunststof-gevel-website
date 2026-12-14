import { ReviewScoreStrip } from "@/components/reviews/score-strip";
import { getWebwinkelkeurScore } from "@/lib/reviews/read";

/** Full-width variant C bar. Google totals come from GOOGLE_REVIEW_STAT. `compact` is one line on category pages. */
export async function ReviewBar({ compact = false }: { compact?: boolean }) {
  const webwinkelkeur = await getWebwinkelkeurScore();
  return <ReviewScoreStrip webwinkelkeur={webwinkelkeur} compact={compact} />;
}
