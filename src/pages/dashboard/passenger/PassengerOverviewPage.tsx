import { ShieldCheck, Ticket, TrainFront } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { OverviewCard } from "@/components/dashboard/OverviewCard";
import { authClient } from "@/lib/auth-client";

export function PassengerOverviewPage() {
  const { data: session } = authClient.useSession();
  const name = session?.user?.name ?? "there";

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <DashboardPageHeader
        kicker="Passenger dashboard"
        title={`Welcome, ${name}`}
        description="Book tickets, follow your trips, and keep your bookings in one place."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <OverviewCard
          to="/dashboard/passenger/bookings"
          title="My bookings"
          description="See every ticket you have booked, with status and payment details."
          status="Available now"
          icon={<Ticket className="size-5" aria-hidden="true" />}
        />
        <OverviewCard
          to="/booking"
          title="Book a train"
          description="Find a train, choose your tickets, and pay securely."
          status="Available now"
          icon={<TrainFront className="size-5" aria-hidden="true" />}
        />
      </div>

      <div className="flex items-start gap-3 border border-navy/15 bg-cream/60 p-4 text-sm text-navy/80">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">Your bookings are private.</p>
          <p className="mt-1 text-navy/70">
            You only ever see your own bookings — never another passenger&apos;s.
          </p>
        </div>
      </div>
    </div>
  );
}
