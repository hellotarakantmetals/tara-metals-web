import type { Metadata } from "next";
import CartView from "@/components/shop/CartView";
import ShopTitle from "@/components/shop/ShopTitle";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Your cart", description: "Your TARA METAL order.", path: "/cart", noindex: true });

export default function CartPage() {
  return (
    <>
      <ShopTitle title="Your cart" />
      <section className="container py-10 md:py-14">
        <CartView />
      </section>
    </>
  );
}
