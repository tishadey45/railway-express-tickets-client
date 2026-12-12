import { ShieldCheck, Ticket, TrainFront, Users } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { OverviewCard } from "@/components/dashboard/OverviewCard";
import { authClient } from "@/lib/auth-client";

export function AdminOverviewPage() {
  const { data: session } = authClient.useSession();
  const name = session?.user?.name ?? "there";

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <DashboardPageHeader
        kicker="Admin dashboard"
        title={`Welcome, ${name}`}
        description="Manage the railway from one place. Each area is being filled in one at a time."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <OverviewCard
          to="/dashboard/trains"
          title="Trains"
          description="Create trains and update schedules and fares. Capacity stays fixed at 100."
          status="Coming soon"
          icon={<TrainFront className="size-5" aria-hidden="true" />}
        />
        <OverviewCard
          title="Payments"
          description="Review verified payments across the system."
          status="Coming soon"
          icon={<Ticket className="size-5" aria-hidden="true" />}
        />
        <OverviewCard
          to="/dashboard/users"
          title="Users & roles"
          description="Review accounts and manage roles."
          status="Coming soon"
          icon={<Users className="size-5" aria-hidden="true" />}
        />
      </div>

      <div className="flex items-start gap-3 border border-navy/15 bg-cream/60 p-4 text-sm text-navy/80">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">Staff access is controlled by role.</p>
          <p className="mt-1 text-navy/70">
            Admins can open every area. Operators see operations only, and
            passengers cannot open the staff console.
          </p>
        </div>
      </div>
    </div>
  );
}
