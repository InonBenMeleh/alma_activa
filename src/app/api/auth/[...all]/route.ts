import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Handles /api/auth/* — Google OAuth redirects + callbacks, email sign-in, sessions.
export const { GET, POST } = toNextJsHandler(auth);
