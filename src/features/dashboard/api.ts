import { apiClient } from "@/api/client";
import type { AdminDashboardSummary } from "@/types/api";

/**
 * Read-only staff dashboard statistics. Only ADMIN and OPERATOR may call this;
 * revenue is computed server-side from CONFIRMED bookings only.
 */
export async function getDashboardSummary(): Promise<AdminDashboardSummary> {
  const response = await apiClient.get<{ data: AdminDashboardSummary }>(
    "/admin/dashboard/summary",
  );
  return response.data.data;
}