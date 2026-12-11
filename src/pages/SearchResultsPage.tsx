import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";

import { getApiErrorMessage } from "@/api/client";
import { TrainResults } from "@/components/site/TrainResults";
import { TrainSearchForm } from "@/components/site/TrainSearchForm";
import { getTrains } from "@/features/trains/api";
import { readTrainSearchParams, trainSearchQuery } from "@/lib/trainSearch";

export function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const criteria = readTrainSearchParams(searchParams);
  const searchQuery = trainSearchQuery(criteria);

  const trainsQuery = useQuery({
    queryKey: ["trains", criteria.origin, criteria.destination],
    queryFn: () =>
      getTrains({
        origin: criteria.origin || undefined,
        destination: criteria.destination || undefined,
      }),
  });

  return (
    <section className="min-h-[calc(100vh-4.5rem)] bg-cream text-navy">
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-10 md:px-8 md:pt-14">
        <TrainSearchForm key={searchQuery} initialCriteria={criteria} />

        <TrainResults
          trains={trainsQuery.data ?? []}
          isLoading={trainsQuery.isLoading}
          error={
            trainsQuery.isError
              ? getApiErrorMessage(
                  trainsQuery.error,
                  "Could not load trains right now.",
                )
              : null
          }
          searchQuery={searchQuery}
        />
      </div>
    </section>
  );
}