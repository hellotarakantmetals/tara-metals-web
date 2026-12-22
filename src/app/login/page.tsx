import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/shop/LoginForm";
import ShopTitle from "@/components/shop/ShopTitle";
import { getCustomer } from "@/lib/customer-session";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Log in", description: "Log in to order and track your orders.", path: "/login", noindex: true });

/** Only paths on this site, so the login can't be used to send people elsewhere. */
const safeNext = (next?: string) => (next && next.startsWith("/") && !next.startsWith("//") ? next : "/account");

export default async function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeNext(searchParams.next);
  if (await getCustomer()) redirect(next);
  return (
    <>
      <ShopTitle title="Log in" intro="Log in with Google or your mobile number to place orders and see their status." />
      <section className="container py-10 md:py-14">
        <LoginForm next={next} />
      </section>
    </>
  );
}
