import { Navigate } from "react-router-dom";

import { AccessDeniedPage } from "@/pages/dashboard/AccessDeniedPage";
import { authClient } from "@/lib/auth-client";
import { getSessionRole } from "@/lib/roles";
import type { UserRole } from "@/types/api";

const HOME_FOR_ROLE: Record<UserRole, string> = {
  ADMIN: "/dashboard/admin",
  OPERATOR: "/dashboard/operator",
  PASSENGER: "/dashboard/passenger",
};

/** `/dashboard` redirects to the signed-in user's role area. */
export function DashboardHome() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <p className="text-sm text-white/70">Loading dashboard...</p>;
  }

  const role = getSessionRole(session?.user);
  if (!role) {
    return <AccessDeniedPage />;
  }

  return <Navigate to={HOME_FOR_ROLE[role]} replace />;
}