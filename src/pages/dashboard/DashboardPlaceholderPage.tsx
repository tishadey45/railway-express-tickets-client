import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";

interface DashboardPlaceholderPageProps {
  kicker: string;
  title: string;
  description: string;
}

/**
 * Shared placeholder for dashboard areas that are not built yet (reference-style
 * "page coming later"). It performs no data fetching and changes no behavior.
 */
export function DashboardPlaceholderPage({
  kicker,
  title,
  description,
}: DashboardPlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <DashboardPageHeader kicker={kicker} title={title} description={description} />

      <div className="border border-navy/15 bg-cream/60 p-6 text-sm text-navy/80">
        <p className="font-semibold">This section is coming soon.</p>
        <p className="mt-1 text-navy/70">
          We are building this area one step at a time.
        </p>
      </div>
    </div>
  );
}
