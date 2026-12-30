import "server-only";
import { FieldValue, type DocumentSnapshot } from "firebase-admin/firestore";
import { MAX_BOXES, MAX_PIECES_PER_BOX, type BoxInfo } from "./box";
import { db } from "./firebase/admin";
import { EMPTY_CUSTOMER, ORDER_STATUSES, type Order, type OrderCustomer, type OrderItem, type OrderStatus } from "./orders";

/**
 * Orders and buyers' saved details, in Firestore:
 *   orders/{id}       one document per order
 *   customers/{uid}   delivery details, filled in at checkout and offered again next time
 *   counters/orders   the last order number used
 * Lists are sorted here rather than in Firestore, so no database indexes have to be set up.
 */

const LIMITS = { text: 200, address: 500, note: 1000, items: 100 };

const clean = (v: unknown, max = LIMITS.text) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** Where product photos are kept. */
const IMAGE_HOSTS = ["cdn.sanity.io", "cdn.shopify.com", "res.cloudinary.com", "images.pexels.com"];

/** The cart comes from the buyer's browser, so a photo address pointing anywhere else is dropped: the shop's admin page loads it. */
function cleanImage(v: unknown) {
  const image = clean(v, 500);
  const base = "https://this-site.invalid";
  try {
    const url = new URL(image, base);
    if (url.origin === base) return image.startsWith("/") ? url.pathname + url.search : "";
    return url.protocol === "https:" && IMAGE_HOSTS.includes(url.hostname) ? image : "";
  } catch {
    return "";
  }
}

function toOrder(snap: DocumentSnapshot): Order {
  const d = snap.data() ?? {};
  return {
    id: snap.id,
    number: d.number ?? "",
    uid: d.uid ?? "",
    status: ORDER_STATUSES.includes(d.status) ? d.status : "placed",
    items: Array.isArray(d.items) ? d.items : [],
    customer: { ...EMPTY_CUSTOMER, ...(d.customer ?? {}) },
    note: d.note ?? "",
    courier: d.courier ?? "",
    trackingNo: d.trackingNo ?? "",
    history: Array.isArray(d.history) ? d.history : [],
    createdAt: d.createdAt ?? "",
    updatedAt: d.updatedAt ?? "",
  };
}

const newestFirst = (a: Order, b: Order) => b.createdAt.localeCompare(a.createdAt);

/** Checks checkout details. Returns an error message for the buyer, or the cleaned details. */
export function cleanCustomer(input: unknown): { ok: true; customer: OrderCustomer } | { ok: false; error: string } {
  const r = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const customer: OrderCustomer = {
    businessName: clean(r.businessName),
    name: clean(r.name),
    phone: clean(r.phone, 20),
    email: clean(r.email),
    gst: clean(r.gst, 20).toUpperCase(),
    address: clean(r.address, LIMITS.address),
    city: clean(r.city),
    state: clean(r.state),
    pincode: clean(r.pincode, 10),
  };
  if (!customer.name) return { ok: false, error: "Please type your name." };
  if (customer.phone.replace(/\D/g, "").length < 10) return { ok: false, error: "Please type a 10-digit phone number." };
  if (!customer.address || !customer.city) return { ok: false, error: "Please type the delivery address and city." };
  if (!/^\d{6}$/.test(customer.pincode)) return { ok: false, error: "Please type a 6-digit pincode." };
  if (customer.gst && !/^[0-9A-Z]{15}$/.test(customer.gst)) return { ok: false, error: "The GST number should be 15 letters and numbers." };
  return { ok: true, customer };
}

const isCount = (n: number, max: number) => Number.isInteger(n) && n >= 1 && n <= max;

/** Checks the cart sent at checkout. The box size comes from the shop's own catalogue (`live`); what the browser sent is only used for a product no longer in it. */
export function cleanItems(input: unknown, live: Record<string, BoxInfo>): OrderItem[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > LIMITS.items) return null;
  const items: OrderItem[] = [];
  for (const raw of input) {
    const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const slug = clean(r.slug);
    const boxes = Number(r.boxes);
    const piecesPerBox = Object.hasOwn(live, slug) ? live[slug].piecesPerBox : Number(r.piecesPerBox);
    const item = { slug, name: clean(r.name), sku: clean(r.sku, 60), size: clean(r.size, 60), qty: boxes * piecesPerBox, piecesPerBox, image: cleanImage(r.image) };
    if (!slug || !item.name || !isCount(boxes, MAX_BOXES) || !isCount(piecesPerBox, MAX_PIECES_PER_BOX)) return null;
    items.push(item);
  }
  return items;
}

export async function getSavedDetails(uid: string): Promise<Partial<OrderCustomer> | null> {
  const snap = await db().collection("customers").doc(uid).get();
  return snap.exists ? (snap.data() as Partial<OrderCustomer>) : null;
}

/** Saves the order with the next order number (TM-1001, TM-1002, …) and remembers the buyer's details. */
export async function createOrder(uid: string, items: OrderItem[], customer: OrderCustomer, note: string): Promise<Order> {
  const firestore = db();
  const ref = firestore.collection("orders").doc();
  const now = new Date().toISOString();
  const order = await firestore.runTransaction(async (tx) => {
    const counterRef = firestore.collection("counters").doc("orders");
    const counter = await tx.get(counterRef);
    const next = (counter.exists ? Number(counter.data()?.last) || 1000 : 1000) + 1;
    const data = {
      number: `TM-${next}`,
      uid,
      status: "placed" as OrderStatus,
      items,
      customer,
      note: clean(note, LIMITS.note),
      courier: "",
      trackingNo: "",
      history: [{ status: "placed" as OrderStatus, at: now }],
      createdAt: now,
      updatedAt: now,
    };
    tx.set(counterRef, { last: next }, { merge: true });
    tx.set(ref, data);
    tx.set(firestore.collection("customers").doc(uid), { ...customer, updatedAt: now }, { merge: true });
    return { id: ref.id, ...data };
  });
  return order;
}

export async function listOrdersForCustomer(uid: string): Promise<Order[]> {
  const snap = await db().collection("orders").where("uid", "==", uid).get();
  return snap.docs.map(toOrder).sort(newestFirst);
}

/** One order, only if it belongs to this buyer. */
export async function getOrderForCustomer(uid: string, id: string): Promise<Order | null> {
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return null;
  const snap = await db().collection("orders").doc(id).get();
  if (!snap.exists) return null;
  const order = toOrder(snap);
  return order.uid === uid ? order : null;
}

/* ---------- Admin ---------- */

export async function listOrders(limit = 300): Promise<Order[]> {
  const snap = await db().collection("orders").orderBy("createdAt", "desc").limit(limit).get();
  return snap.docs.map(toOrder);
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return null;
  const snap = await db().collection("orders").doc(id).get();
  return snap.exists ? toOrder(snap) : null;
}

/** Removes an order for good. Returns false if it was already gone. */
export async function deleteOrder(id: string): Promise<boolean> {
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return false;
  const ref = db().collection("orders").doc(id);
  if (!(await ref.get()).exists) return false;
  await ref.delete();
  return true;
}

/** Moves an order to a new step and/or saves the courier details. Each step change is added to its history. */
export async function updateOrder(id: string, change: { status?: OrderStatus; courier?: string; trackingNo?: string; note?: string }) {
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return null;
  const ref = db().collection("orders").doc(id);
  const now = new Date().toISOString();
  return db().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return null;
    const current = toOrder(snap);
    const update: Record<string, string | FieldValue> = { updatedAt: now };
    if (change.courier !== undefined) update.courier = clean(change.courier, 80);
    if (change.trackingNo !== undefined) update.trackingNo = clean(change.trackingNo, 80);
    if (change.status && change.status !== current.status) {
      update.status = change.status;
      update.history = FieldValue.arrayUnion({ status: change.status, at: now, ...(change.note ? { note: clean(change.note, 300) } : {}) });
    }
    tx.update(ref, update);
    return true;
  });
}
