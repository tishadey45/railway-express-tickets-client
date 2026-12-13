import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { getApiErrorMessage } from "@/api/client";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { TrainList } from "@/components/dashboard/TrainList";
import { getTrains } from "@/features/trains/api";

/**
 * Staff train list page (`/dashboard/trains`). Reuses the public
 * `GET /api/v1/train` endpoint and the shared `["trains"]` query key that the
 * creation form invalidates after a successful save.
 */
export function TrainListPage() {
  const trainsQuery = useQuery({
    queryKey: ["trains"],
    queryFn: () => getTrains(),
  });

  const error = trainsQuery.isError
    ? getApiErrorMessage(
        trainsQuery.error,
        "Could not load trains. Please try again.",
      )
    : null;

  return (
    <div className="mx-auto max-w-6xl">
      <DashboardPageHeader
        kicker="Operations"
        title="Trains"
        description="Every train in the system, with its route, schedule, fare, and seats left. Create a train and it is saved with your account as its creator."
        actions={
          <Link
            to="/dashboard/trains/new"
            className="inline-flex h-10 items-center gap-2 rounded-md border border-navy bg-navy px-4 text-sm font-medium text-white transition-colors hover:bg-navy/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <Plus className="size-4" aria-hidden="true" />
            New train
          </Link>
        }
      />

      <TrainList
        trains={trainsQuery.data ?? []}
        isLoading={trainsQuery.isLoading}
        isRefetching={trainsQuery.isFetching && !trainsQuery.isLoading}
        error={error}
        onRefresh={() => {
          void trainsQuery.refetch();
        }}
      />
    </div>
  );
}
