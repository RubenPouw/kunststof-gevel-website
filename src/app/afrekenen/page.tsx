import { CheckoutForm } from "@/app/afrekenen/checkout-form";
import { ReviewBar } from "@/components/reviews/review-bar";
import { montageEnabled } from "@/lib/montage-flag";
import { paymentMethodsEnabled } from "@/lib/payments";

type Props = { searchParams: Promise<{ afhalen?: string }> };

export default async function CheckoutPage({ searchParams }: Props) {
  const { afhalen } = await searchParams;
  const methods = paymentMethodsEnabled();
  return (
    <>
      <ReviewBar />
      <CheckoutForm
        klarna={methods.klarna}
        riverty={methods.riverty}
        belgium={false}
        pickupDefault={afhalen === "1"}
        montageEnabled={montageEnabled()}
      />
    </>
  );
}
