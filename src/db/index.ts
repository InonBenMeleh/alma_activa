import "server-only";
import type { D1Database, D1PreparedStatement } from "@cloudflare/workers-types";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

declare global {
  interface CloudflareEnv {
    /** Cloudflare D1 binding, declared in wrangler.jsonc. */
    DB: D1Database;
  }
}

/**
 * The D1 binding only exists while a request is being handled, so it is looked up on every
 * query instead of at import time (this module is also imported by `next build`).
 * D1 has no interactive transactions: keep writes to a single statement, or use `db.batch`.
 */
const d1 = {
  prepare: (query: string) => getCloudflareContext().env.DB.prepare(query),
  batch: (statements: D1PreparedStatement[]) => getCloudflareContext().env.DB.batch(statements),
} as D1Database;

export const db = drizzle(d1, { schema });
