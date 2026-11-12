import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import { auth } from "@/lib/auth";

/** Current customer session (deduplicated per request). Returns null when signed out. */
export const getSession = cache(async () => {
  // Read headers outside the try/catch: Next throws a special error here during prerendering
  // to switch the page to dynamic rendering, and it must not be swallowed.
  const requestHeaders = await headers();
  try {
    return await auth.api.getSession({ headers: requestHeaders });
  } catch (error) {
    console.error("[alma-activa] Could not read the session:", error);
    return null;
  }
});
