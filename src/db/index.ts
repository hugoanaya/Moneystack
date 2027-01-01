import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

function connect() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set. See README.md.");

  const pool = new Pool({ connectionString });
  // Neon closes idle connections. Without a listener, that would crash the server.
  pool.on("error", (error) => console.error("Idle database connection closed:", error.message));
  return drizzle(pool, { schema });
}

// Kept on globalThis so hot reloads in development reuse one pool.
const store = globalThis as unknown as { db?: ReturnType<typeof connect> };

export function getDb() {
  return (store.db ??= connect());
}
