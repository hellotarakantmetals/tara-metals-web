import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckIcon, WhatsAppIcon } from "@/components/Icons";
import ProductCard from "@/components/ProductCard";
import OrderProgress from "@/components/shop/OrderProgress";
import { getProductsLike } from "@/lib/catalog";
import { getCustomer } from "@/lib/customer-session";
import { qtyText, totalQty } from "@/lib/box";
import { pieces } from "@/lib/format";
import {
  STATUS_INFO,
  formatDate,
  orderWhatsappMessage,
  shopWhatsappLink,
} from "@/lib/orders";
import { getOrderForCustomer } from "@/lib/orders-db";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Order",
  robots: { index: false, follow: false },
};

export default async function OrderPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const [params, searchParams] = await Promise.all([props.params, props.searchParams]);
  const customer = await getCustomer();
  if (!customer)
    redirect(`/login?next=/account/orders/${encodeURIComponent(params.id)}`);
  const order = await getOrderForCustomer(customer.uid, params.id);
  if (!order) notFound();

  const waitingForWhatsapp = order.status === "placed";
  const sendLink = shopWhatsappLink(orderWhatsappMessage(order));
  const c = order.customer;
  const similar = await getProductsLike(
    order.items.map((i) => i.slug),
    4,
  ).catch(() => []);

  return (
    <>
      <section className="container py-10 md:py-14">
        <Link href="/account" className="btn-link">
          ← All my orders
        </Link>

        {searchParams.placed && waitingForWhatsapp && (
          <div className="mt-6 rounded-2xl border border-accent/40 bg-accent/10 p-6 sm:p-8">
            <p className="flex items-center gap-2 text-lg font-semibold text-fg">
              <CheckIcon className="h-5 w-5 text-accent" /> Order {order.number}{" "}
              is placed
            </p>
            <p className="mt-2 text-fg/75">
              One more step: send it to us on WhatsApp. We&apos;ll confirm the
              price and delivery there, and you&apos;ll see the confirmation
              here.
            </p>
            <a
              href={sendLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-5 w-full sm:w-auto"
            >
              <WhatsAppIcon className="h-5 w-5" /> Send order on WhatsApp
            </a>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl">Order {order.number}</h1>
            <p className="mt-1 text-fg/60">
              Placed {formatDate(order.createdAt)}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-sm font-semibold ${STATUS_INFO[order.status].badge}`}
          >
            {STATUS_INFO[order.status].label}
          </span>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-8">
            <div className="card p-6">
              <h2 className="mb-5 text-xl">Order status</h2>
              <OrderProgress order={order} />
              {(order.courier || order.trackingNo) && (
                <p className="mt-6 rounded-xl bg-fg/[0.05] p-4 text-sm">
                  {order.courier && (
                    <>
                      Courier: <b>{order.courier}</b>
                    </>
                  )}
                  {order.courier && order.trackingNo && " · "}
                  {order.trackingNo && (
                    <>
                      Tracking number: <b>{order.trackingNo}</b>
                    </>
                  )}
                </p>
              )}
            </div>

            <div className="card p-6">
              <h2 className="mb-3 text-xl">Products</h2>
              <ul className="divide-y divide-fg/[0.12]">
                {order.items.map((i, n) => (
                  <li key={n} className="flex items-center gap-4 py-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={i.image}
                      alt=""
                      className="h-16 w-16 shrink-0 bg-canvas-alt object-cover"
                      loading="lazy"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/products/${i.slug}`}
                        className="font-semibold text-fg hover:text-accent"
                      >
                        {i.name}
                      </Link>
                      <p className="text-sm text-fg/60">
                        {[i.size && `Size: ${i.size}`, i.sku]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm text-fg/80">
                      {pieces(i.qty)}
                    </span>
                  </li>
                ))}
                <li className="flex justify-between gap-3 pt-3 text-sm font-semibold text-fg">
                  <span>Total</span>
                  <span className="text-right">
                    {qtyText(totalQty(order.items))}
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <aside className="card space-y-4 p-6 text-sm">
            <div>
              <h2 className="mb-2 text-xl">Delivery</h2>
              <p className="text-fg/80">
                {c.businessName && (
                  <>
                    <b>{c.businessName}</b>
                    <br />
                  </>
                )}
                {c.name} · {c.phone}
                <br />
                {[c.address, c.city, c.state, c.pincode]
                  .filter(Boolean)
                  .join(", ")}
                {c.gst && (
                  <>
                    <br />
                    GST: {c.gst}
                  </>
                )}
              </p>
            </div>
            {order.note && (
              <div>
                <h3 className="font-semibold">Your note</h3>
                <p className="text-fg/75">{order.note}</p>
              </div>
            )}
            <a
              href={
                waitingForWhatsapp
                  ? sendLink
                  : whatsappLink(
                      `Hello TARA METAL, I have a question about my order ${order.number}.`,
                    )
              }
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline w-full"
            >
              <WhatsAppIcon className="h-4 w-4" />{" "}
              {waitingForWhatsapp
                ? "Send order on WhatsApp"
                : "Ask about this order"}
            </a>
          </aside>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="border-t border-fg/[0.14] bg-canvas-alt py-14 md:py-20">
          <div className="container">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fg/55">
                  Order again or add to your range
                </p>
                <h2 className="mt-1 text-3xl">Similar products</h2>
              </div>
              <Link
                href="/products"
                className="text-sm text-accent hover:underline"
              >
                View all products
              </Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
