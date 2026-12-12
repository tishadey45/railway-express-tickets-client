import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { TrainForm } from "@/components/dashboard/TrainForm";

/**
 * Staff train creation page (`/dashboard/trains`). The route guard restricts
 * access to ADMIN and OPERATOR; the form talks to `POST /api/v1/train`.
 */
export function TrainCreatePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <DashboardPageHeader
        kicker="Operations"
        title="Trains"
        description="Create a train with its route, schedule, and fare. Capacity is fixed at 100 and managed by the server."
      />

      <div className="max-w-3xl">
        <TrainForm />
      </div>
    </div>
  );
}
