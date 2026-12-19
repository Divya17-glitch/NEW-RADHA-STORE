import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Used only by the optional Drizzle CLI, never by the storefront build.
config({ path: [".env.local", ".env"], quiet: true });
const url = process.env.DATABASE_URL?.trim();

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  tablesFilter: ["store_carts"],
  ...(url ? { dbCredentials: { url } } : {}),
});
