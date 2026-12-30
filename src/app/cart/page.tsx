import type { Metadata } from "next";
import CartView from "@/components/shop/CartView";
import ShopTitle from "@/components/shop/ShopTitle";
import { getBoxInfo } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Your cart", description: "Your TARA METAL order.", path: "/cart", noindex: true });

export default async function CartPage() {
  const live = await getBoxInfo();
  return (
    <>
      <ShopTitle title="Your Cart" />
      <section className="container py-10 md:py-14">
        <CartView live={live} />
      </section>
    </>
  );
}
