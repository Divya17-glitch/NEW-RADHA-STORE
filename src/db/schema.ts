import { jsonb, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import type { Cart } from "@/lib/ordering";

export const carts = pgTable("store_carts", {
  id: uuid("id").primaryKey().defaultRandom(),
  items: jsonb("items").$type<Cart>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
