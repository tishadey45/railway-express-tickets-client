import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  Banknote,
  CalendarDays,
  Percent,
  RefreshCw,
  Ticket,
  TrainFront,
} from "lucide-react";

import { getApiErrorMessage } from "@/api/client";
import { getDashboardSummary } from "@/features/dashboard/api";
import { BOOKING_STATUS_META } from "@/features/booking/status";
import { formatBdt, formatDateTime } from "@/lib/format";
import type { BookingStatus } from "@/types/api";

const STATUS_ORDER: BookingStatus[] = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "PAID_UNCONFIRMED",
];

const STATUS_BAR_CLASS: Record<BookingStatus, string> = {
  PENDING_PAYMENT: "bg-blue",
  CONFIRMED: "bg-lime",
  PAID_UNCONFIRMED: "bg-navy/35",
};

const STATUS_BADGE_CLASS: Record<BookingStatus, string> = {
  PENDING_PAYMENT: "border-blue/40 bg-blue/10 text-navy",
  CONFIRMED: "border-lime/70 bg-lime/25 text-navy",
  PAID_UNCONFIRMED: "border-navy/20 bg-cream text-navy/80",
};

const formatCount = (value: number) => value.toLocaleString("en-US");

const formatPercent = (value: number) =>
  value.toLocaleString("en-US", { maximumFractionDigits: 1 });

/**
 * Live read-only staff statistics from `GET /api/v1/admin/dashboard/summary`.
 * Rendered on both the Admin and Operator overview pages (the API allows both).
 */
export function OverviewStats() {
  const summaryQuery = useQuery({
    queryKey: ["adminDashboardSummary"],
    queryFn: getDashboardSummary,
    retry: false,
  });

  if (summaryQuery.isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-lg border border-navy/10 bg-white"
          />
        ))}
      </div>
    );
  }

  if (summaryQuery.isError || !summaryQuery.data) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
      >
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <div>
          <p>
            {getApiErrorMessage(
              summaryQuery.error,
              "Could not load dashboard statistics.",
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              void summaryQuery.refetch();
            }}
            className="mt-2 inline-flex items-center gap-1.5 font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Try again
          </button>
        </div>
      </div>
    );
  }

  const { trains, bookings, recent, topTrains, generatedAt } = summaryQuery.data;

  const kpis = [
    {
      label: "Confirmed tickets",
      value: formatCount(trains.confirmedTickets),
      hint: `${formatCount(trains.totalCapacity)} seats across ${formatCount(trains.total)} trains`,
      icon: Ticket,
    },
    {
      label: "Seat utilization",
      value: `${formatPercent(trains.seatUtilizationPercent)}%`,
      hint: "Confirmed tickets against total capacity",
      icon: Percent,
    },
    {
      label: "Confirmed revenue",
      value: formatBdt(bookings.confirmedRevenue.amountMinor),
      hint: "Confirmed bookings only; pending and paid-unconfirmed excluded",
      icon: Banknote,
    },
    {
      label: "Total bookings",
      value: formatCount(bookings.total),
      hint: `${formatCount(recent.bookings)} in the last ${recent.days} days`,
      icon: CalendarDays,
    },
  ];

  const recentConfirmedShare =
    recent.bookings > 0
      ? Math.round((recent.confirmedBookings / recent.bookings) * 100)
      : 0;

  return (
    <section aria-labelledby="overview-snapshot" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="overview-snapshot"
            className="font-heading text-xl font-semibold tracking-tight text-navy"
          >
            Network at a glance
          </h2>
          <p className="mt-1 text-sm text-navy/65">
            Live read-only figures from trains and bookings. Nothing here changes
            a booking or a seat count.
          </p>
        </div>
        <p className="text-xs text-navy/55">
          Updated {formatDateTime(generatedAt)}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-lg border border-navy/10 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-navy/60">
                  {kpi.label}
                </p>
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-cream text-navy">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-heading text-xl font-semibold tracking-[-0.03em] break-words text-navy tabular-nums lg:text-2xl">
                {kpi.value}
              </p>
              <p className="mt-1.5 text-xs leading-5 text-navy/60">{kpi.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section
          aria-labelledby="bookings-by-status"
          className="rounded-lg border border-navy/10 bg-white p-5 shadow-sm"
        >
          <h3
            id="bookings-by-status"
            className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-navy/60"
          >
            Bookings by status
          </h3>
          <p className="mt-2 font-heading text-2xl font-semibold tracking-tight text-navy tabular-nums">
            {formatCount(bookings.total)}
            <span className="ml-2 font-sans text-xs font-medium tracking-normal text-navy/55">
              all statuses
            </span>
          </p>

          <ul className="mt-4 space-y-3">
            {STATUS_ORDER.map((status) => {
              const count = bookings.byStatus[status] ?? 0;
              const share = bookings.total > 0 ? (count / bookings.total) * 100 : 0;
              return (
                <li key={status}>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`rounded border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.1em] ${STATUS_BADGE_CLASS[status]}`}
                    >
                      {BOOKING_STATUS_META[status].label}
                    </span>
                    <span className="text-sm font-medium text-navy tabular-nums">
                      {formatCount(count)}
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-navy/5"
                  >
                    <div
                      className={`h-full ${STATUS_BAR_CLASS[status]}`}
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          aria-labelledby="recent-activity"
          className="rounded-lg border border-navy/10 bg-white p-5 shadow-sm"
        >
          <h3
            id="recent-activity"
            className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-navy/60"
          >
            Last {recent.days} days
          </h3>
          <div className="mt-2 grid grid-cols-2 gap-4">
            <div>
              <p className="font-heading text-2xl font-semibold tracking-tight text-navy tabular-nums">
                {formatCount(recent.bookings)}
              </p>
              <p className="mt-1 text-xs text-navy/60">Bookings created</p>
            </div>
            <div>
              <p className="font-heading text-2xl font-semibold tracking-tight text-navy tabular-nums">
                {formatCount(recent.confirmedBookings)}
              </p>
              <p className="mt-1 text-xs text-navy/60">Confirmed</p>
            </div>
          </div>

          <div className="mt-4 border-t border-navy/10 pt-3">
            <div className="flex items-center justify-between text-xs text-navy/60">
              <span>Confirmed share</span>
              <span className="font-medium text-navy tabular-nums">
                {recentConfirmedShare}%
              </span>
            </div>
            <div
              aria-hidden="true"
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-navy/5"
            >
              <div
                className="h-full bg-lime"
                style={{ width: `${recentConfirmedShare}%` }}
              />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="fleet-status"
          className="rounded-lg border border-navy/10 bg-white p-5 shadow-sm"
        >
          <h3
            id="fleet-status"
            className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-navy/60"
          >
            Fleet overview
          </h3>
          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-navy/60">Total trains</dt>
              <dd className="font-heading text-xl font-semibold text-navy tabular-nums">
                {formatCount(trains.total)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t border-navy/10 pt-3">
              <dt className="text-navy/60">Total capacity</dt>
              <dd className="font-heading text-xl font-semibold text-navy tabular-nums">
                {formatCount(trains.totalCapacity)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t border-navy/10 pt-3">
              <dt className="text-navy/60">Confirmed tickets</dt>
              <dd className="font-heading text-xl font-semibold text-navy tabular-nums">
                {formatCount(trains.confirmedTickets)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t border-navy/10 pt-3">
              <dt className="text-navy/60">Sold-out trains</dt>
              <dd className="font-heading text-xl font-semibold text-navy tabular-nums">
                {formatCount(trains.soldOut)}
              </dd>
            </div>
          </dl>

          <p className="mt-4 flex items-start gap-2 border-t border-navy/10 pt-3 text-xs leading-5 text-navy/60">
            <TrainFront className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Capacity is fixed per train; remaining seats come from the confirmed
            counter.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="top-trains"
        className="rounded-lg border border-navy/10 bg-white shadow-sm"
      >
        <div className="px-5 pt-5">
          <h3
            id="top-trains"
            className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-navy/60"
          >
            Top 5 trains by confirmed tickets
          </h3>
          <p className="mt-1 text-sm text-navy/65">
            Up to five trains ranked by confirmed tickets.
          </p>
        </div>

        {topTrains.length === 0 ? (
          <div className="m-5 rounded-md border border-dashed border-navy/25 bg-cloud/60 px-5 py-8 text-center">
            <p className="font-medium text-navy">No confirmed tickets yet.</p>
            <p className="mt-1 text-sm text-navy/60">
              Trains appear here once a booking is confirmed.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-sm">
              <thead className="bg-cloud/70">
                <tr className="border-y border-navy/10">
                  <th className="h-11 px-5 text-left text-xs font-semibold uppercase tracking-[0.12em] text-navy/70">
                    Train
                  </th>
                  <th className="h-11 px-5 text-left text-xs font-semibold uppercase tracking-[0.12em] text-navy/70">
                    Route
                  </th>
                  <th className="h-11 px-5 text-right text-xs font-semibold uppercase tracking-[0.12em] text-navy/70">
                    Confirmed bookings
                  </th>
                  <th className="h-11 px-5 text-right text-xs font-semibold uppercase tracking-[0.12em] text-navy/70">
                    Tickets
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/10">
                {topTrains.map((train) => (
                  <tr key={train.trainId} className="hover:bg-cream/60">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-navy">
                        {train.name ?? "Train unavailable"}
                      </p>
                      {train.number ? (
                        <p className="mt-1 text-xs uppercase tracking-[0.1em] text-navy/55">
                          {train.number}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-5 py-3.5 text-navy/80">
                      {train.origin && train.destination
                        ? `${train.origin} → ${train.destination}`
                        : "Route unavailable"}
                    </td>
                    <td className="px-5 py-3.5 text-right text-navy/80 tabular-nums">
                      {formatCount(train.confirmedBookings)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-medium text-navy tabular-nums">
                      {formatCount(train.confirmedTickets)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}