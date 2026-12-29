import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/shop/LoginForm";
import ShopTitle from "@/components/shop/ShopTitle";
import { getCustomer } from "@/lib/customer-session";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Log in", description: "Log in to order and track your orders.", path: "/login", noindex: true });

/**
 * Only paths on this site, so the login can't be used to send people elsewhere. Read the way a browser reads it:
 * "/\evil.com" also leaves the site, which checking for a leading "//" alone would miss.
 */
function safeNext(next: string | string[] | undefined) {
  if (typeof next !== "string" || !next.startsWith("/")) return "/account";
  const base = "http://this-site.invalid";
  try {
    const url = new URL(next, base);
    // A path that itself starts with "//" would leave the site when it is used again.
    return url.origin === base && !url.pathname.startsWith("//") ? url.pathname + url.search + url.hash : "/account";
  } catch {
    return "/account";
  }
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = safeNext((await searchParams).next);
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
