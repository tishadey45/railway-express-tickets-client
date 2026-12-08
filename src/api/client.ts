import axios from "axios";

import { env } from "@/lib/env";

// Shared Axios instance. The dev server proxies /api to the Express backend,
// so requests use the relative base URL. Auth headers and error normalisation
// are added in a later phase.
export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});
