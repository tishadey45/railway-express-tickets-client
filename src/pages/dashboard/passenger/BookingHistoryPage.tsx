import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import { getApiErrorMessage } from "@/api/client";
import { BookingStatusBadge } from "@/components/booking/BookingStatusBadge";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { getMyBookings } from "@/features/booking/api";
import { REFUND_NOTICE_TEXT } from "@/features/booking/status";
import { getTrains } from "@/features/trains/api";
import { formatBdt, formatDateTime } from "@/lib/format";
import type { Train } from "@/types/api";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-navy/60">{label}</dt>
      <dd className="font-medium text-navy">{value}</dd>
    </div>
  );
}

export function BookingHistoryPage() {
  const bookingsQuery = useQuery({
    queryKey: ["myBookings"],
    queryFn: getMyBookings,
  });
  const trainsQuery = useQuery({ queryKey: ["trains"], queryFn: () => getTrains() });

  const trainsById = new Map<string, Train>(
    (trainsQuery.data ?? []).map((train) => [train._id, train]),
  );

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        kicker="Passenger dashboard"
        title="My bookings"
        description="Your bookings, newest first. Amounts are shown in BDT."
      />

      {bookingsQuery.isLoading ? (
        <p className="text-sm text-navy/60">Loading your bookings...</p>
      ) : bookingsQuery.isError ? (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p>
            {getApiErrorMessage(
              bookingsQuery.error,
              "Could not load your bookings.",
            )}
          </p>
          <button
            type="button"
            onClick={() => bookingsQuery.refetch()}
            className="mt-3 border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      ) : (bookingsQuery.data?.length ?? 0) === 0 ? (
        <div className="border border-navy/10 bg-white p-6 text-navy">
          <p className="text-sm text-navy/70">You have no bookings yet.</p>
          <Link
            to="/booking"
            className="mt-4 inline-block border border-blue bg-blue px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue/90"
          >
            Book a train
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {bookingsQuery.data?.map((booking) => {
            const train = trainsById.get(booking.trainId);
            return (
              <li
                key={booking._id}
                className="border border-navy/10 bg-white p-5 text-navy"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-base font-semibold">
                      {train ? `${train.name} (${train.number})` : "Train"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-navy/60">
                      {train
                        ? `${train.origin} → ${train.destination}`
                        : "Route unavailable"}
                    </p>
                  </div>
                  <BookingStatusBadge status={booking.status} />
                </div>

                <dl className="mt-4 space-y-1 text-sm">
                  <Row
                    label="Reference"
                    value={booking.bookingReference ?? "Pending"}
                  />
                  <Row label="Tickets" value={String(booking.quantity)} />
                  <Row
                    label="Amount"
                    value={
                      booking.totalPaid
                        ? formatBdt(booking.totalPaid.amountMinor)
                        : "Not paid"
                    }
                  />
                  <Row label="Booked" value={formatDateTime(booking.createdAt)} />
                </dl>

                {booking.status === "PAID_UNCONFIRMED" ? (
                  <p className="mt-3 border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {REFUND_NOTICE_TEXT}
                  </p>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <Link
                    to={`/dashboard/passenger/bookings/${booking._id}`}
                    className="text-sm font-medium text-blue hover:underline"
                  >
                    View details
                  </Link>
                  {booking.status === "PENDING_PAYMENT" ? (
                    <Link
                      to={`/payment/${booking._id}`}
                      className="inline-flex h-9 items-center rounded-md border border-blue bg-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-blue/90"
                    >
                      Complete payment
                    </Link>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}