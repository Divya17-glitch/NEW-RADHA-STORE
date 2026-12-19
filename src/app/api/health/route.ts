import { db } from "@/db";
import { carts } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// The storefront is healthy in local mode even if optional sync is down.
export async function GET() {
  let status = "disabled";
  try {
    const database = await db();
    if (database) {
      await database.select({ id: carts.id }).from(carts).limit(0);
      status = "ready";
    } else if (process.env.DATABASE_URL?.trim()) {
      status = "unavailable";
    }
  } catch {
    status = "unavailable";
  }
  return Response.json({ ok: true, database: status, storage: status === "ready" ? "postgres" : "local" }, {
    headers: { "Cache-Control": "no-store" },
  });
}
