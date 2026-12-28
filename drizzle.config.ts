import { defineConfig } from "drizzle-kit";

// Only used to generate SQL migrations; Wrangler applies them to D1 (npm run db:local / db:remote).
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "sqlite",
});
