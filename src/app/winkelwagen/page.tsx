import { CartView } from "@/app/winkelwagen/cart-view";
import { ReviewBar } from "@/components/reviews/review-bar";
import { montageEnabled } from "@/lib/montage-flag";

export default function CartPage() {
  return (
    <>
      <ReviewBar />
      <CartView montageEnabled={montageEnabled()} />
    </>
  );
}
