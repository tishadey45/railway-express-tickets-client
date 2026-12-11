import { USER_ROLES, type UserRole } from "@/types/api";

/** Type guard for valid application roles (reuses the shared role list). */
export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  );
}

/** Reads and validates the role from a Better Auth session user. */
export function getSessionRole(user: unknown): UserRole | null {
  if (typeof user !== "object" || user === null) {
    return null;
  }
  const role = (user as { role?: unknown }).role;
  return isUserRole(role) ? role : null;
}

/** Human-friendly labels for each application role. */
export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrator",
  OPERATOR: "Train Operator",
  PASSENGER: "Passenger",
};