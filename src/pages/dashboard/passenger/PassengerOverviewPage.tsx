import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { OverviewCard } from "@/components/dashboard/OverviewCard";
import { authClient } from "@/lib/auth-client";

export function PassengerOverviewPage() {
  const { data: session } = authClient.useSession();
  const name = session?.user?.name ?? "there";

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        kicker="Passenger dashboard"
        title={`Welcome, ${name}`}
        description="This is your passenger overview. Booking and payment tools will be added in later stages."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <OverviewCard
          title="Bookings"
          description="Your train bookings will appear here in upcoming stages."
          status="Coming soon"
        />
        <OverviewCard
          title="Payments"
          description="Your payment history will appear here in upcoming stages."
          status="Coming soon"
        />
      </div>
    </div>
  );
}