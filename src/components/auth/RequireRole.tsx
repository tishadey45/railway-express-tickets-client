import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

import { AccessDeniedPage } from "@/pages/dashboard/AccessDeniedPage";
import { authClient } from "@/lib/auth-client";
import { getSessionRole } from "@/lib/roles";
import type { UserRole } from "@/types/api";

interface RequireRoleProps {
  allow: readonly UserRole[];
  children: ReactNode;
}

/**
 * Route guard based on the Better Auth session:
 * - while loading: show a loader (never redirect yet)
 * - not signed in: redirect to /sign-in
 * - signed in but role not allowed: show Access Denied (no auto-redirect)
 * - allowed: render the protected content
 */
export function RequireRole({ allow, children }: RequireRoleProps) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="mx-auto flex max-w-6xl items-center justify-center px-5 py-20 text-sm text-white/70">
        Checking your session...
      </div>
    );
  }

  if (!session?.user) {
    return <Navigate to="/sign-in" replace />;
  }

  const role = getSessionRole(session.user);
  if (!role || !allow.includes(role)) {
    return <AccessDeniedPage />;
  }

  return <>{children}</>;
}