import { createAuthClient } from "better-auth/react";

/** Browser-side auth helpers (same origin, so no baseURL needed). */
export const authClient = createAuthClient();
