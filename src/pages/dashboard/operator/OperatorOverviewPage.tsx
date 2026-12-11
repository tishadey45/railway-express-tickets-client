import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { OverviewCard } from "@/components/dashboard/OverviewCard";
import { authClient } from "@/lib/auth-client";

export function OperatorOverviewPage() {
  const { data: session } = authClient.useSession();
  const name = session?.user?.name ?? "there";

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        kicker="Operator dashboard"
        title={`Welcome, ${name}`}
        description="This is the operator overview. Train tools will be added in later stages."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <OverviewCard
          title="Trains"
          description="Create and update train schedules and fares."
          status="Coming soon"
        />
        <OverviewCard
          title="Availability"
          description="Live availability tools will appear here in upcoming stages."
          status="Coming soon"
        />
      </div>
    </div>
  );
}