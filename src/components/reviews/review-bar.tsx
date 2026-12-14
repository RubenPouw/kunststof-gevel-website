import { ReviewScoreStrip } from "@/components/reviews/score-strip";
import { getWebwinkelkeurScore } from "@/lib/reviews/read";

/** Full-width variant C bar. Google totals come from GOOGLE_REVIEW_STAT. `mobileLine` is the one-line bar under 768px on category pages. */
export async function ReviewBar({ mobileLine = false }: { mobileLine?: boolean }) {
  const webwinkelkeur = await getWebwinkelkeurScore();
  return <ReviewScoreStrip webwinkelkeur={webwinkelkeur} mobileLine={mobileLine} />;
}
