import axios from "axios";

import { env } from "@/lib/env";
import type { ApiError } from "@/types/api";

// Shared Axios instance. The dev server proxies /api to the Express backend,
// so requests use the relative base URL.
export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  // Send the Better Auth session cookie with API requests.
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

/** Turns an unknown error (usually an Axios error) into a readable message. */
export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError<{ error?: ApiError }>(error)) {
    const message = error.response?.data?.error?.message;
    if (message) {
      return message;
    }
    if (!error.response) {
      return "Cannot reach the server. Please check your connection and try again.";
    }
  }

  if (!axios.isAxiosError(error) && error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}