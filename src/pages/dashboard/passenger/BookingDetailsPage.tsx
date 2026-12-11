import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";

import { getApiErrorMessage } from "@/api/client";
import { BookingStatusBadge } from "@/components/booking/BookingStatusBadge";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { getBooking } from "@/features/booking/api";
import {
  BOOKING_STATUS_META,
  REFUND_NOTICE_TEXT,
} from "@/features/booking/status";
import { getTrain } from "@/features/trains/api";
import { formatBdt, formatDateTime } from "@/lib/format";

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-[0.12em] text-navy/50">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-navy">{value}</dd>
    </div>
  );
}

export function BookingDetailsPage() {
  const { bookingId = "" } = useParams();

  const bookingQuery = useQuery({
    queryKey: ["booking", bookingId],
    queryFn: () => getBooking(bookingId),
    enabled: Boolean(bookingId),
    retry: false,
  });

  const booking = bookingQuery.data;

  const trainQuery = useQuery({
    queryKey: ["train", booking?.trainId],
    queryFn: () => getTrain(booking!.trainId),
    enabled: Boolean(booking?.trainId),
  });

  if (bookingQuery.isLoading) {
    return <p className="text-sm text-navy/60">Loading booking...</p>;
  }

  if (bookingQuery.isError) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader kicker="Booking" title="Booking details" />
        <div
          role="alert"
          className="border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p>
            {getApiErrorMessage(
              bookingQuery.error,
              "Could not load this booking.",
            )}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => bookingQuery.refetch()}
              className="border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              Retry
            </button>
            <Link
              to="/dashboard/passenger/bookings"
              className="text-xs font-semibold text-blue hover:underline"
            >
              Back to my bookings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  const meta = BOOKING_STATUS_META[booking.status];
  const train = trainQuery.data;

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        kicker="Booking"
        title={
          booking.bookingReference
            ? `Reference ${booking.bookingReference}`
            : "Booking details"
        }
        description="Details for this booking. One passenger can only view their own bookings."
      />

      <div className="flex items-center justify-between gap-3 border border-navy/10 bg-white p-5 text-navy">
        <div>
          <p className="font-heading text-lg font-semibold">
            {train ? `${train.name} (${train.number})` : "Train"}
          </p>
          <p className="mt-0.5 text-sm text-navy/60">
            {train
              ? `${train.origin} → ${train.destination} · ${train.departureTime}–${train.arrivalTime}`
              : "Train details unavailable"}
          </p>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>

      <section className="border border-navy/10 bg-white p-5 text-navy">
        <h2 className="font-heading text-base font-semibold">Booking</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            label="Reference"
            value={booking.bookingReference ?? "Pending"}
          />
          <Field label="Tickets" value={String(booking.quantity)} />
          <Field label="Booked on" value={formatDateTime(booking.createdAt)} />
          <Field
            label="Amount paid"
            value={
              booking.totalPaid
                ? formatBdt(booking.totalPaid.amountMinor)
                : "Not paid"
            }
          />
        </dl>
      </section>

      <section className="border border-navy/10 bg-white p-5 text-navy">
        <h2 className="font-heading text-base font-semibold">Passengers</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {booking.tickets.map((ticket, index) => (
            <li key={index} className="flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-full bg-navy text-xs text-white">
                {index + 1}
              </span>
              <span className="text-navy">{ticket.passengerName}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="border border-navy/10 bg-white p-5 text-navy">
        <h2 className="font-heading text-base font-semibold">Status</h2>
        <p className="mt-2 text-sm text-navy/70">{meta.explanation}</p>
        {booking.status === "PAID_UNCONFIRMED" ? (
          <p className="mt-3 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {REFUND_NOTICE_TEXT}
          </p>
        ) : null}
      </section>

      <Link
        to="/dashboard/passenger/bookings"
        className="inline-block text-sm font-medium text-blue hover:underline"
      >
        ← Back to my bookings
      </Link>
    </div>
  );
}