import type { Metadata } from "next";
import { redirect } from "next/navigation";
import CheckoutForm from "@/components/shop/CheckoutForm";
import ShopTitle from "@/components/shop/ShopTitle";
import { getBoxInfo } from "@/lib/catalog";
import { getCustomer } from "@/lib/customer-session";
import { EMPTY_CUSTOMER } from "@/lib/orders";
import { getSavedDetails } from "@/lib/orders-db";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Checkout", description: "Place your TARA METAL order.", path: "/checkout", noindex: true });

export default async function CheckoutPage() {
  const customer = await getCustomer();
  if (!customer) redirect("/login?next=/checkout");

  // Details from the last order, so repeat buyers don't type them again.
  const [saved, live] = await Promise.all([getSavedDetails(customer.uid).catch(() => null), getBoxInfo()]);
  const initial = {
    ...EMPTY_CUSTOMER,
    name: customer.name,
    email: customer.email,
    phone: customer.phone.replace(/^\+91/, ""),
    ...Object.fromEntries(Object.entries(saved ?? {}).filter(([k, v]) => k in EMPTY_CUSTOMER && typeof v === "string" && v)),
  };

  return (
    <>
      <ShopTitle title="Checkout" />
      <section className="container py-10 md:py-14">
        <CheckoutForm initial={initial} live={live} />
      </section>
    </>
  );
}
