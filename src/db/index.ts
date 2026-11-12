import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * One connection pool per server instance (reused across hot reloads in dev).
 * `prepare: false` keeps it compatible with transaction poolers (Neon / Supabase pooled URLs).
 * postgres.js connects lazily, so importing this module never opens a connection by itself.
 */
const globalForDb = globalThis as unknown as { almaActivaSql?: ReturnType<typeof postgres> };

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url && process.env.NODE_ENV !== "test") {
    console.warn("[alma-activa] DATABASE_URL is not set — database calls will fail until it is configured.");
  }
  return postgres(url ?? "postgres://localhost:5432/alma_activa", { prepare: false, max: 5 });
}

const sql = globalForDb.almaActivaSql ?? createClient();
if (process.env.NODE_ENV !== "production") globalForDb.almaActivaSql = sql;

export const db = drizzle(sql, { schema });
export type Database = typeof db;
