import { NextRequest, NextResponse } from "next/server";
import {
  addShopifyCartLines,
  createShopifyCart,
  getShopifyCart,
  isShopifyConfigured,
  removeShopifyCartLines,
  updateShopifyCartLines,
} from "@/lib/shopify/client";
import type { Cart } from "@/lib/shopify/types";

const CART_COOKIE = "tm_cart_id";

function setCartCookie(res: NextResponse, cartId: string) {
  res.cookies.set(CART_COOKIE, cartId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function GET(req: NextRequest) {
  if (!isShopifyConfigured()) {
    return NextResponse.json({ configured: false, cart: null });
  }

  const cartId = req.cookies.get(CART_COOKIE)?.value;
  if (!cartId) {
    return NextResponse.json({ configured: true, cart: null });
  }

  try {
    const cart = await getShopifyCart(cartId);
    const res = NextResponse.json({ configured: true, cart });
    if (!cart) res.cookies.delete(CART_COOKIE);
    return res;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load cart";
    return NextResponse.json({ configured: true, cart: null, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isShopifyConfigured()) {
    return NextResponse.json({ configured: false, cart: null });
  }

  try {
    const body = (await req.json()) as { merchandiseId?: string; quantity?: number };
    const merchandiseId = body.merchandiseId?.trim();
    const quantity = Math.max(1, Math.min(999, Number(body.quantity || 1)));

    if (!merchandiseId) {
      return NextResponse.json({ error: "merchandiseId is required" }, { status: 400 });
    }

    const existingCartId = req.cookies.get(CART_COOKIE)?.value;
    let cart: Cart;

    if (existingCartId) {
      try {
        cart = await addShopifyCartLines(existingCartId, [{ merchandiseId, quantity }]);
      } catch {
        // Stale or completed cart — start a fresh Shopify cart
        cart = await createShopifyCart([{ merchandiseId, quantity }]);
      }
    } else {
      cart = await createShopifyCart([{ merchandiseId, quantity }]);
    }

    const res = NextResponse.json({ configured: true, cart });
    setCartCookie(res, cart.id);
    return res;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to add item to cart";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isShopifyConfigured()) {
    return NextResponse.json({ configured: false, cart: null });
  }

  const cartId = req.cookies.get(CART_COOKIE)?.value;
  if (!cartId) {
    return NextResponse.json({ error: "No active cart" }, { status: 400 });
  }

  try {
    const body = (await req.json()) as { lineId?: string; quantity?: number };
    const lineId = body.lineId?.trim();
    const quantity = Number(body.quantity ?? 1);

    if (!lineId) {
      return NextResponse.json({ error: "lineId is required" }, { status: 400 });
    }

    const cart =
      quantity <= 0
        ? await removeShopifyCartLines(cartId, [lineId])
        : await updateShopifyCartLines(cartId, [{ id: lineId, quantity: Math.min(999, quantity) }]);

    return NextResponse.json({ configured: true, cart });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update cart";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isShopifyConfigured()) {
    return NextResponse.json({ configured: false, cart: null });
  }

  const cartId = req.cookies.get(CART_COOKIE)?.value;
  if (!cartId) {
    return NextResponse.json({ configured: true, cart: null });
  }

  try {
    const body = (await req.json().catch(() => ({}))) as { lineIds?: string[] };
    const queryLineId = req.nextUrl.searchParams.get("lineId");
    const lineIds = body.lineIds?.length ? body.lineIds : queryLineId ? [queryLineId] : [];

    if (lineIds.length === 0) {
      return NextResponse.json({ error: "lineIds is required" }, { status: 400 });
    }

    const cart = await removeShopifyCartLines(cartId, lineIds);
    return NextResponse.json({ configured: true, cart });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to remove cart line";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
