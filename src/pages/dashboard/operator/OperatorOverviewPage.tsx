import { LayoutDashboard, ShieldCheck, TrainFront } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { OverviewCard } from "@/components/dashboard/OverviewCard";
import { authClient } from "@/lib/auth-client";

export function OperatorOverviewPage() {
  const { data: session } = authClient.useSession();
  const name = session?.user?.name ?? "there";

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <DashboardPageHeader
        kicker="Operator dashboard"
        title={`Welcome, ${name}`}
        description="Operate the railway from one place. Train tools are being filled in one at a time."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <OverviewCard
          to="/dashboard/trains"
          title="Trains"
          description="Create and update train schedules and fares."
          status="Coming soon"
          icon={<TrainFront className="size-5" aria-hidden="true" />}
        />
        <OverviewCard
          title="Availability"
          description="Live availability tools will appear here in upcoming stages."
          status="Coming soon"
          icon={<LayoutDashboard className="size-5" aria-hidden="true" />}
        />
      </div>

      <div className="flex items-start gap-3 border border-navy/15 bg-cream/60 p-4 text-sm text-navy/80">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">Operators see operations only.</p>
          <p className="mt-1 text-navy/70">
            Admin-only areas stay hidden, and passengers cannot open the staff
            console.
          </p>
        </div>
      </div>
    </div>
  );
}
