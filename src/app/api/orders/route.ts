import { NextRequest, NextResponse } from "next/server";
import { getBoxInfo } from "@/lib/catalog";
import { getCustomer } from "@/lib/customer-session";
import { cleanCustomer, cleanItems, createOrder } from "@/lib/orders-db";
import { orderWhatsappMessage, shopWhatsappLink } from "@/lib/orders";

/** Checkout: saves the order as "Waiting for confirmation" and returns the WhatsApp link that sends it to the shop. */
export async function POST(req: NextRequest) {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "Please log in to place your order." }, { status: 401 });

  const body = ((await req.json().catch(() => null)) ?? {}) as { items?: unknown; details?: unknown; note?: unknown };
  const items = cleanItems(body.items, await getBoxInfo());
  if (!items) return NextResponse.json({ error: "Your cart couldn't be read. Please reload the page and try again." }, { status: 400 });
  const details = cleanCustomer(body.details);
  if (!details.ok) return NextResponse.json({ error: details.error }, { status: 400 });
  // Google accounts carry the email; phone logins carry the verified number.
  if (!details.customer.email && customer.email) details.customer.email = customer.email;

  try {
    const order = await createOrder(customer.uid, items, details.customer, typeof body.note === "string" ? body.note : "");
    return NextResponse.json({ id: order.id, number: order.number, whatsapp: shopWhatsappLink(orderWhatsappMessage(order)) });
  } catch (error) {
    console.error("[orders] could not save order:", error);
    return NextResponse.json({ error: "Your order couldn't be saved. Please try again." }, { status: 502 });
  }
}
