import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import * as schema from "./schema";

/**
 * Node (local / Vercel): one connection pool per server instance, reused across hot reloads in dev.
 * Cloudflare Workers: I/O objects (sockets) can't be shared between requests, so every use of `db`
 * gets its own short-lived client — via the HYPERDRIVE binding when present, else DATABASE_URL.
 * `prepare: false` keeps it compatible with transaction poolers (Neon / Supabase pooled URLs).
 * postgres.js connects lazily, so importing this module never opens a connection by itself.
 */
const isWorkers = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
const globalForDb = globalThis as unknown as { almaActivaSql?: ReturnType<typeof postgres> };

function connectionString(): string | undefined {
  if (isWorkers) {
    try {
      const hyperdrive = (getCloudflareContext().env as { HYPERDRIVE?: { connectionString: string } }).HYPERDRIVE;
      if (hyperdrive) return hyperdrive.connectionString;
    } catch {
      // not inside a request — fall through to DATABASE_URL
    }
  }
  return process.env.DATABASE_URL;
}

function createClient() {
  const url = connectionString();
  if (!url && process.env.NODE_ENV !== "test") {
    console.warn("[alma-activa] DATABASE_URL is not set — database calls will fail until it is configured.");
  }
  return postgres(url ?? "postgres://localhost:5432/alma_activa", { prepare: false, max: isWorkers ? 1 : 5 });
}

function createDb() {
  return drizzle(createClient(), { schema });
}

type Db = ReturnType<typeof createDb>;

function nodeDb(): Db {
  const sql = globalForDb.almaActivaSql ?? createClient();
  if (process.env.NODE_ENV !== "production") globalForDb.almaActivaSql = sql;
  return drizzle(sql, { schema });
}

const shared = isWorkers ? undefined : nodeDb();

export const db: Db = shared ?? (new Proxy({} as Db, {
  get(_target, prop) {
    const client = createDb();
    const value = Reflect.get(client, prop);
    return typeof value === "function" ? value.bind(client) : value;
  },
}));
export type Database = typeof db;
