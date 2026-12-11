import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { OverviewCard } from "@/components/dashboard/OverviewCard";
import { authClient } from "@/lib/auth-client";

export function AdminOverviewPage() {
  const { data: session } = authClient.useSession();
  const name = session?.user?.name ?? "there";

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        kicker="Admin dashboard"
        title={`Welcome, ${name}`}
        description="This is the admin overview. Management tools will be added in later stages."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <OverviewCard
          title="Trains"
          description="Create trains and manage schedules and fares."
          status="Coming soon"
        />
        <OverviewCard
          title="Payments"
          description="Review payments across the system."
          status="Coming soon"
        />
        <OverviewCard
          title="Users & roles"
          description="Account and role tools will appear here in upcoming stages."
          status="Coming soon"
        />
      </div>
    </div>
  );
}