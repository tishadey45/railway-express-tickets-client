import { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { Menu, TrainFront } from "lucide-react";

import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { authClient } from "@/lib/auth-client";
import { getSessionRole } from "@/lib/roles";

/**
 * Responsive dashboard shell: a fixed navy sidebar (desktop) / off-canvas
 * drawer (mobile) with a dashboard-only mobile header. It owns the single
 * drawer state shared with the sidebar.
 */
export function DashboardLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const role = getSessionRole(session?.user);
  const name = session?.user?.name ?? null;

  // Close the drawer on Escape (single owner of this listener).
  useEffect(() => {
    if (!drawerOpen) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  function closeDrawer() {
    setDrawerOpen(false);
  }

  return (
    <div className="min-h-screen bg-cloud text-navy">
      {drawerOpen ? (
        <button
          type="button"
          aria-label="Close dashboard menu"
          onClick={closeDrawer}
          className="fixed inset-0 z-40 cursor-default bg-navy/60 lg:hidden"
        />
      ) : null}

      <DashboardSidebar
        role={role}
        name={name}
        open={drawerOpen}
        onClose={closeDrawer}
        onNavigate={closeDrawer}
      />

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-navy/10 bg-cloud/95 px-5 backdrop-blur lg:hidden">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <span className="relative grid size-8 place-items-center rounded-[2px] bg-navy text-white">
              <TrainFront className="size-4" strokeWidth={2} aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -bottom-0.5 size-1.5 bg-lime"
              />
            </span>
            <span className="font-heading text-base font-bold tracking-tight">
              Railway Express
            </span>
          </Link>

          <button
            type="button"
            aria-label="Open dashboard menu"
            aria-expanded={drawerOpen}
            aria-controls="dashboard-sidebar"
            onClick={() => setDrawerOpen(true)}
            className="grid size-10 shrink-0 place-items-center border border-navy/20 text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </header>

        <main className="px-5 py-8 md:px-8 md:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}