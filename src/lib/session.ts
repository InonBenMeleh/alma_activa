import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import { auth } from "@/lib/auth";

/** Current customer session (deduplicated per request). Returns null when signed out. */
export const getSession = cache(async () => {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch (error) {
    console.error("[vayo] Could not read the session:", error);
    return null;
  }
});
