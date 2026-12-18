import { ShieldCheck } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { OverviewStats } from "@/components/dashboard/OverviewStats";
import { authClient } from "@/lib/auth-client";

export function OperatorOverviewPage() {
  const { data: session } = authClient.useSession();
  const name = session?.user?.name ?? "there";

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <DashboardPageHeader
        kicker="Operator dashboard"
        title={`Welcome, ${name}`}
        description="Live read-only figures from trains and bookings across the network."
      />

      <OverviewStats />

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
