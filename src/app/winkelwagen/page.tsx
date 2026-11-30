import { CartView } from "@/app/winkelwagen/cart-view";
import { ReviewBar } from "@/components/reviews/review-bar";
import { listProducts } from "@/lib/catalog";

export default async function CartPage() {
  const products = await listProducts();
  const catalog = products.filter(
    (product) =>
      product.category === "gevelbekleding" ||
      product.category === "dakranden" ||
      product.category === "montage" ||
      product.category === "plafondpanelen",
  );
  return (
    <>
      <ReviewBar />
      <CartView catalog={catalog} />
    </>
  );
}
