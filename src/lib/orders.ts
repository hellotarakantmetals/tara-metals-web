/**
 * Orders, shared by the shop's pages, the buyer's account and the admin. There is no online payment: checkout saves
 * the order as "Waiting for confirmation" and sends the buyer to WhatsApp. The shop agrees the price there, then
 * moves the order along in the admin, and the buyer sees each step in their account.
 */
import { boxesOf, totalText } from "./box";
import { pieces } from "./format";
import { site } from "./site";

export const ORDER_STATUSES = ["placed", "confirmed", "packed", "dispatched", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_INFO: Record<OrderStatus, { label: string; customer: string; badge: string }> = {
  placed: { label: "Waiting for confirmation", customer: "We have your order. We'll confirm it with you on WhatsApp.", badge: "bg-amber-500/20 text-amber-900" },
  confirmed: { label: "Confirmed", customer: "Your order is confirmed and is being prepared.", badge: "bg-sky-500/20 text-sky-900" },
  packed: { label: "Packed", customer: "Your order is packed and ready to go.", badge: "bg-indigo-500/20 text-indigo-900" },
  dispatched: { label: "Dispatched", customer: "Your order is on its way.", badge: "bg-violet-500/20 text-violet-900" },
  delivered: { label: "Delivered", customer: "Your order has been delivered.", badge: "bg-emerald-500/20 text-emerald-900" },
  cancelled: { label: "Cancelled", customer: "This order was cancelled.", badge: "bg-burgundy/10 text-burgundy/70" },
};

/** The steps shown as a progress line; "cancelled" is shown separately. */
export const PROGRESS: OrderStatus[] = ["placed", "confirmed", "packed", "dispatched", "delivered"];

export type OrderItem = {
  slug: string;
  name: string;
  sku: string;
  size: string;
  /** Pieces. Always whole boxes, except in orders from before 30 Dec 2026. */
  qty: number;
  /** The product's box size when it was ordered. Orders from before 30 Dec 2026 don't have it. */
  piecesPerBox?: number;
  image: string;
};

export type OrderCustomer = {
  businessName: string;
  name: string;
  phone: string;
  email: string;
  gst: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

export type OrderEvent = { status: OrderStatus; at: string; note?: string };

export type Order = {
  id: string;
  number: string;
  uid: string;
  status: OrderStatus;
  items: OrderItem[];
  customer: OrderCustomer;
  note: string;
  courier: string;
  trackingNo: string;
  history: OrderEvent[];
  createdAt: string;
  updatedAt: string;
};

/** "2 boxes (4 pieces)", or "3 pieces" in an order from before products had a box size. */
export const itemQty = (i: Pick<OrderItem, "qty" | "piecesPerBox">) => (i.piecesPerBox ? boxesOf(i.qty / i.piecesPerBox, i.piecesPerBox) : pieces(i.qty));

/** The whole order, counted the same way as its products. */
export function orderQty(items: Pick<OrderItem, "qty" | "piecesPerBox">[]) {
  const boxed = items.flatMap((i) => (i.piecesPerBox ? [{ boxes: i.qty / i.piecesPerBox, piecesPerBox: i.piecesPerBox }] : []));
  return boxed.length === items.length ? totalText(boxed) : pieces(items.reduce((n, i) => n + i.qty, 0));
}

export const EMPTY_CUSTOMER: OrderCustomer = { businessName: "", name: "", phone: "", email: "", gst: "", address: "", city: "", state: "", pincode: "" };

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** The WhatsApp message the buyer sends to confirm an order. The admin link lets the shop open it in one tap. */
export function orderWhatsappMessage(order: Pick<Order, "id" | "number" | "items" | "customer" | "note">) {
  const c = order.customer;
  const lines = [
    `Hello TARA METAL, I've placed order ${order.number} on your website. Please confirm it.`,
    ``,
    ...order.items.map((i, n) => `${n + 1}. ${i.name}${i.sku ? ` (${i.sku})` : ""}${i.size ? ` · Size: ${i.size}` : ""} · Qty: ${itemQty(i)}`),
    `Total: ${orderQty(order.items)}`,
    ``,
    c.businessName ? `Business: ${c.businessName}` : null,
    `Name: ${c.name} · Phone: ${c.phone}`,
    c.gst ? `GST: ${c.gst}` : null,
    `Deliver to: ${[c.address, c.city, c.state, c.pincode].filter(Boolean).join(", ")}`,
    order.note ? `Note: ${order.note}` : null,
    ``,
    `Order: ${site.url}/admin/orders/${order.id}`,
  ];
  return lines.filter((l) => l !== null).join("\n");
}

export const shopWhatsappLink = (message: string) => `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;

/** A link for the shop to message the buyer about their order. */
export function customerWhatsappLink(order: Pick<Order, "number" | "customer">, text = "") {
  const digits = order.customer.phone.replace(/\D/g, "");
  const number = digits.length === 10 ? `91${digits}` : digits;
  const message = text || `Hello ${order.customer.name}, this is TARA METAL about your order ${order.number}.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
