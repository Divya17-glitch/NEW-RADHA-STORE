import { eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { carts } from "@/db/schema";
import { validCart, type Cart } from "@/lib/ordering";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cookie = "radha_cart";
const headers = { "Cache-Control": "private, no-store" };

function cartId(request: NextRequest) {
  const id = request.cookies.get(cookie)?.value;
  return id && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id) ? id : null;
}

// Local mode never claims a server write, creates a cookie, or replaces an
// existing local cart with an empty server cart.
function localCart(items: Cart | null = null) {
  return NextResponse.json({ storage: "local", persisted: false, items }, { headers });
}

export async function GET(request: NextRequest) {
  try {
    const database = await db();
    if (!database) return localCart();
    const id = cartId(request);
    // Without a cookie, check availability of the table without reading any cart.
    const [saved] = await database.select({ items: carts.items }).from(carts)
      .where(id ? eq(carts.id, id) : sql`false`);
    const items = validCart(saved?.items) ? saved.items : null;
    return NextResponse.json({ storage: "postgres", items }, { headers });
  } catch {
    return localCart();
  }
}

export async function PUT(request: NextRequest) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json" ||
      request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "Expected a same-site JSON request." }, { status: 400, headers });
  }
  const items: unknown = await request.json().catch(() => null);
  if (!validCart(items)) {
    return NextResponse.json({ error: "Invalid product or quantity." }, { status: 400, headers });
  }

  try {
    const database = await db();
    if (!database) return localCart(items);
    const id = cartId(request);
    const response = NextResponse.json({ storage: "postgres", persisted: true, items }, { headers });
    if (!Object.keys(items).length) {
      if (id) await database.delete(carts).where(eq(carts.id, id));
      response.cookies.delete(cookie);
      return response;
    }
    const updated = id ? await database.update(carts).set({ items, updatedAt: new Date() })
      .where(eq(carts.id, id)).returning({ id: carts.id }) : [];
    const [saved] = updated.length ? updated : await database.insert(carts).values({ items }).returning({ id: carts.id });
    response.cookies.set(cookie, saved.id, {
      path: "/", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 90,
      secure: request.nextUrl.protocol === "https:",
    });
    return response;
  } catch {
    // The browser has already committed the edit. Keep its pending flag so
    // even a removal is retried rather than undone by a stale database read.
    return localCart(items);
  }
}
