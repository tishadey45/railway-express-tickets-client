import { QueryClient } from "@tanstack/react-query";

// Shared TanStack Query client. Feature-specific queries are added in later
// phases; the defaults below are sensible for this API.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});
