import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BoxIcon, CartIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/Icons";
import AccountOrderCard from "@/components/shop/AccountOrderCard";
import LogoutButton from "@/components/shop/LogoutButton";
import { getCustomer } from "@/lib/customer-session";
import type { Order, OrderCustomer } from "@/lib/orders";
import { getSavedDetails, listOrdersForCustomer } from "@/lib/orders-db";
import { pageMetadata } from "@/lib/seo";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = pageMetadata({ title: "My account", description: "Your TARA METAL orders.", path: "/account", noindex: true });

const FINISHED = new Set<Order["status"]>(["delivered", "cancelled"]);

/** +919420434728 → +91 94204 34728 */
const prettyPhone = (p: string) => (/^\+91\d{10}$/.test(p) ? `+91 ${p.slice(3, 8)} ${p.slice(8)}` : p);

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

export default async function AccountPage() {
  const customer = await getCustomer();
  if (!customer) redirect("/login?next=/account");

  const [orders, saved] = await Promise.all([
    listOrdersForCustomer(customer.uid).catch((error) => {
      console.error("[account] could not load orders:", error);
      return null;
    }),
    getSavedDetails(customer.uid).catch(() => null) as Promise<Partial<OrderCustomer> | null>,
  ]);

  const name = saved?.name || customer.name || "";
  const first = name.split(/\s+/)[0] || "";
  const firstName = first ? first[0]!.toUpperCase() + first.slice(1) : "";
  const active = orders?.filter((o) => !FINISHED.has(o.status)) ?? [];
  const past = orders?.filter((o) => FINISHED.has(o.status)) ?? [];
  const delivered = past.filter((o) => o.status === "delivered").length;
  const address = saved ? [saved.address, saved.city, saved.state, saved.pincode].filter(Boolean).join(", ") : "";

  return (
    <>
      {/* Header: who is logged in, how, and their order counts */}
      <div className="border-b border-burgundy/15 bg-bone">
        <div className="container py-8 md:py-12">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-burgundy font-display text-xl text-bone sm:h-16 sm:w-16 sm:text-2xl">
                {initials(name || saved?.businessName || "") || "TM"}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-burgundy/70">My account</p>
                <h1 className="text-3xl md:text-4xl">{firstName ? `Namaste, ${firstName}` : "Namaste"}</h1>
                <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-burgundy/70">
                  {customer.phone ? <PhoneIcon className="h-4 w-4 shrink-0" /> : <MailIcon className="h-4 w-4 shrink-0" />}
                  <span className="truncate">{customer.phone ? prettyPhone(customer.phone) : customer.email}</span>
                </p>
              </div>
            </div>
            <LogoutButton />
          </div>

          {orders && orders.length > 0 && (
            <dl className="mt-8 grid max-w-xl grid-cols-3 gap-3">
              {[
                ["Orders", orders.length],
                ["In progress", active.length],
                ["Delivered", delivered],
              ].map(([label, n]) => (
                <div key={label} className="rounded-2xl border border-burgundy/15 bg-bone px-4 py-3">
                  <dd className="font-display text-2xl text-burgundy md:text-3xl">{n}</dd>
                  <dt className="whitespace-nowrap text-[11px] uppercase tracking-[0.08em] text-burgundy/70 sm:text-xs sm:tracking-[0.12em]">{label}</dt>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      <section className="container grid items-start gap-8 py-10 md:py-14 lg:grid-cols-[1fr_21rem]">
        <div className="space-y-10">
          {orders === null ? (
            <p className="rounded-xl border border-red-600/30 bg-red-600/10 text-red-800 p-4">Your orders couldn&apos;t be loaded. Please reload the page.</p>
          ) : orders.length === 0 ? (
            <div className="rounded-[1.75rem] border border-dashed border-burgundy/30 p-10 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-burgundy/10 text-burgundy">
                <BoxIcon className="h-7 w-7" />
              </span>
              <h2 className="mt-4 text-2xl">No orders yet</h2>
              <p className="mx-auto mt-2 max-w-sm text-burgundy/70">Add products to your cart and check out. Your orders and where they are will show here.</p>
              <Link href="/products" className="btn-primary mt-6">
                Browse products
              </Link>
            </div>
          ) : (
            <>
              {active.length > 0 && (
                <div>
                  <h2 className="mb-4 text-2xl">
                    In progress <span className="text-burgundy/70">({active.length})</span>
                  </h2>
                  <ul className="grid gap-4">
                    {active.map((o) => (
                      <AccountOrderCard key={o.id} order={o} />
                    ))}
                  </ul>
                </div>
              )}
              {past.length > 0 && (
                <div>
                  <h2 className="mb-4 text-2xl">
                    Past orders <span className="text-burgundy/70">({past.length})</span>
                  </h2>
                  <ul className="grid gap-4">
                    {past.map((o) => (
                      <AccountOrderCard key={o.id} order={o} />
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-28">
          <div className="rounded-[1.75rem] border border-burgundy/15 bg-bone p-6">
            <h2 className="text-xl">Delivery details</h2>
            {saved && (saved.name || address) ? (
              <>
                <dl className="mt-4 space-y-3 text-sm">
                  {saved.businessName && (
                    <div>
                      <dt className="text-burgundy/70">Business</dt>
                      <dd className="font-semibold text-burgundy">{saved.businessName}</dd>
                    </div>
                  )}
                  {(saved.name || saved.phone) && (
                    <div>
                      <dt className="text-burgundy/70">Contact</dt>
                      <dd className="text-burgundy">{[saved.name, saved.phone].filter(Boolean).join(" · ")}</dd>
                    </div>
                  )}
                  {address && (
                    <div>
                      <dt className="text-burgundy/70">Address</dt>
                      <dd className="text-burgundy">{address}</dd>
                    </div>
                  )}
                  {saved.gst && (
                    <div>
                      <dt className="text-burgundy/70">GST</dt>
                      <dd className="font-mono text-burgundy">{saved.gst}</dd>
                    </div>
                  )}
                </dl>
                <p className="mt-4 text-xs text-burgundy/70">We fill these in for you at checkout. You can change them there on your next order.</p>
              </>
            ) : (
              <p className="mt-2 text-sm text-burgundy/70">Your business name and address are saved with your first order, so you don&apos;t have to type them again.</p>
            )}
          </div>

          <div className="rounded-[1.75rem] border border-burgundy/15 bg-bone p-6">
            <h2 className="text-xl">Need help?</h2>
            <p className="mt-2 text-sm text-burgundy/70">Questions about an order, price or delivery? Message us on WhatsApp.</p>
            <a
              href={whatsappLink("Hello TARA METAL, I have a question about my order.")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline mt-4 w-full"
            >
              <WhatsAppIcon className="h-4 w-4" /> Chat on WhatsApp
            </a>
            <Link href="/products" className="btn-link mt-4">
              <CartIcon className="h-4 w-4" /> Continue shopping
            </Link>
          </div>
        </aside>
      </section>
    </>
  );
}
