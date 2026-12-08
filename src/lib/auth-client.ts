import { createAuthClient } from "better-auth/react";

// The Better Auth routes live on the Express backend at /api/auth and are
// reached through the Vite proxy, so the browser origin is the correct base.
// The client appends "/api/auth" automatically.
export const authClient = createAuthClient({
  baseURL: window.location.origin,
  fetchOptions: {
    credentials: "include",
  },
});