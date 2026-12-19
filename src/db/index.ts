import type { NodePgDatabase } from "drizzle-orm/node-postgres";

// Nothing (including the PostgreSQL driver) is initialized during route
// discovery or in a database-free deployment. Share a pool per warm instance.
const shared = globalThis as typeof globalThis & {
  radhaDatabase?: Promise<NodePgDatabase>;
};

async function connect(connectionString: string): Promise<NodePgDatabase> {
  const [{ drizzle }, { Pool }] = await Promise.all([
    import("drizzle-orm/node-postgres"), import("pg"),
  ]);
  const pool = new Pool({
    connectionString,
    max: 3,
    connectionTimeoutMillis: 2000,
    query_timeout: 3000,
    idleTimeoutMillis: 5000,
    allowExitOnIdle: true,
  });
  pool.on("error", () => console.warn("An idle store database connection closed."));
  return drizzle(pool);
}

export async function db(): Promise<NodePgDatabase | null> {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) return null;
  try {
    const url = new URL(connectionString);
    if (!url.hostname || !["postgres:", "postgresql:"].includes(url.protocol)) return null;
    shared.radhaDatabase ??= connect(connectionString);
    return await shared.radhaDatabase;
  } catch {
    // An unusable optional configuration must not take the shop offline.
    shared.radhaDatabase = undefined;
    return null;
  }
}
