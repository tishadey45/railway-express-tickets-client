import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, LogOut, Ticket, TrainFront, Users, X } from "lucide-react";
import toast from "react-hot-toast";

import { UserAvatar } from "@/components/dashboard/UserAvatar";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/cn";
import { getSessionRole, ROLE_LABELS } from "@/lib/roles";
import type { UserRole } from "@/types/api";

// Each link lists the roles that may see it. Every destination here has a
// route in the dashboard router, even when its page is still a placeholder.
const sections: {
  label: string;
  items: {
    to: string;
    label: string;
    icon: typeof LayoutDashboard;
    roles: UserRole[];
  }[];
}[] = [
  {
    label: "Workspace",
    items: [
      {
        to: "/dashboard/admin",
        label: "Overview",
        icon: LayoutDashboard,
        roles: ["ADMIN"],
      },
      {
        to: "/dashboard/operator",
        label: "Overview",
        icon: LayoutDashboard,
        roles: ["OPERATOR"],
      },
      {
        to: "/dashboard/passenger",
        label: "Overview",
        icon: LayoutDashboard,
        roles: ["PASSENGER"],
      },
    ],
  },
  {
    label: "Travel",
    items: [
      {
        to: "/dashboard/passenger/bookings",
        label: "My Bookings",
        icon: Ticket,
        roles: ["PASSENGER"],
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        to: "/dashboard/bookings",
        label: "Bookings",
        icon: Ticket,
        roles: ["OPERATOR", "ADMIN"],
      },
      {
        to: "/dashboard/trains",
        label: "Trains",
        icon: TrainFront,
        roles: ["OPERATOR", "ADMIN"],
      },
    ],
  },
  {
    label: "Administration",
    items: [
      {
        to: "/dashboard/users",
        label: "Users & roles",
        icon: Users,
        roles: ["ADMIN"],
      },
    ],
  },
];

interface DashboardSidebarProps {
  role: UserRole | null;
  name: string | null;
  /** Mobile drawer open state (owned by the dashboard shell). */
  open: boolean;
  /** Close the mobile drawer. */
  onClose: () => void;
  /** Called after a navigation link is used (to close the drawer). */
  onNavigate: () => void;
}

function subtitleForRole(role: UserRole | null): string {
  if (role === "PASSENGER") {
    return "Passenger area";
  }
  if (role === "ADMIN" || role === "OPERATOR") {
    return "Staff console";
  }
  return "Console";
}

export function DashboardSidebar({
  role,
  name,
  open,
  onClose,
  onNavigate,
}: DashboardSidebarProps) {
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();

  const effectiveRole = role ?? getSessionRole(session?.user);
  const displayName = name ?? session?.user?.name ?? null;
  const email = session?.user?.email ?? null;

  const visibleSections = sections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => effectiveRole !== null && item.roles.includes(effectiveRole),
      ),
    }))
    .filter((section) => section.items.length > 0);

  async function handleSignOut() {
    if (signingOut) {
      return;
    }
    setSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message ?? "Could not sign out. Please try again.");
        return;
      }
      onClose();
      navigate("/", { replace: true });
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <aside
      id="dashboard-sidebar"
      aria-label="Dashboard"
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 bg-navy text-white transition-[transform,visibility] duration-200",
        open
          ? "visible translate-x-0"
          : "-translate-x-full invisible lg:visible lg:translate-x-0",
      )}
    >
      {/* Brand block */}
      <div className="flex h-[4.5rem] shrink-0 items-center justify-between gap-3 border-b border-white/10 px-5">
        <NavLink
          to="/"
          className="flex min-w-0 items-center gap-3 rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
        >
          <span className="relative grid size-9 shrink-0 place-items-center rounded-[2px] bg-white text-navy">
            <TrainFront className="size-5" strokeWidth={2} aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute -right-1 -bottom-1 size-2 bg-lime"
            />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-heading text-base font-bold leading-tight tracking-tight">
              Railway Express
            </span>
            <span className="block truncate text-[0.7rem] text-white/65">
              {subtitleForRole(effectiveRole)}
            </span>
          </span>
        </NavLink>

        <button
          type="button"
          aria-label="Close dashboard menu"
          onClick={onClose}
          className="grid size-9 shrink-0 place-items-center border border-white/25 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime lg:hidden"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="Dashboard" className="flex-1 overflow-y-auto px-3 py-6">
        {visibleSections.map((section) => (
          <div key={section.label} className="mb-6 last:mb-0">
            <p className="px-3 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white/60">
              {section.label}
            </p>
            <ul className="mt-2 space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-3 border-l-2 px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime",
                          isActive
                            ? "border-lime bg-white/10 text-white"
                            : "border-transparent text-white/65 hover:bg-white/5 hover:text-white",
                        )
                      }
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {item.label}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Profile + sign out */}
      <div className="shrink-0 border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <UserAvatar name={displayName} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {displayName ?? "Signed in"}
            </p>
            {email ? (
              <p className="truncate text-xs text-white/65">{email}</p>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="border border-lime/40 bg-lime/10 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-lime">
            {effectiveRole ? ROLE_LABELS[effectiveRole] : "—"}
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex items-center gap-1.5 border border-white/25 px-2.5 py-1.5 text-xs font-medium text-white/80 transition-colors hover:border-white/50 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </div>
    </aside>
  );
}
