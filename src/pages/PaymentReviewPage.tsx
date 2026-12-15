import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, Loader2, Ticket, TrainFront, Users } from "lucide-react";

import { getApiErrorMessage } from "@/api/client";
import { BookingStatusBadge } from "@/components/booking/BookingStatusBadge";
import { REFUND_NOTICE_TEXT } from "@/features/booking/status";
import { getBooking, initPayment, isPaymentNotConfigured } from "@/features/booking/api";
import { getTrains } from "@/features/trains/api";
import { formatBdt, formatDateTime } from "@/lib/format";
import type { Booking, Train } from "@/types/api";

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

function errorStatus(error: unknown): number | undefined {
  return (error as { response?: { status?: number } } | null)?.response?.status;
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-navy/60">{label}</dt>
      <dd className="text-right font-medium text-navy">{value}</dd>
    </div>
  );
}

function StateCard({ children }: { children: React.ReactNode }) {
  return (
    <section className="min-h-[calc(100vh-4.5rem)] bg-cream text-navy">
      <div className="mx-auto max-w-2xl px-5 py-14 md:px-8">
        <div className="rounded-lg border border-navy/15 bg-white p-6 shadow-sm md:p-8">
          {children}
        </div>
      </div>
    </section>
  );
}

/**
 * Review-and-pay page for one of the signed-in passenger's own bookings.
 * Ownership is enforced by the backend (`GET /api/v1/booking/:id`); this page
 * only decides whether to *offer* payment — the amount and status are always
 * recomputed server-side by `initPayment`.
 */
export function PaymentReviewPage() {
  const { bookingId = "" } = useParams();
  const validId = OBJECT_ID_PATTERN.test(bookingId);

  const bookingQuery = useQuery({
    queryKey: ["booking", bookingId],
    queryFn: () => getBooking(bookingId),
    enabled: validId,
    retry: false,
  });
  const trainsQuery = useQuery({ queryKey: ["trains"], queryFn: () => getTrains() });

  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  const booking: Booking | undefined = bookingQuery.data;
  const train: Train | null = booking
    ? ((trainsQuery.data ?? []).find((t) => t._id === booking.trainId) ?? null)
    : null;

  const totalMinor =
    train && booking ? train.fare.amountMinor * booking.quantity : null;

  async function handlePay() {
    if (!booking || paying) return;
    setPaying(true);
    setPayError(null);
    try {
      const { gatewayUrl } = await initPayment(booking._id);
      window.location.assign(gatewayUrl);
    } catch (err) {
      setPayError(
        isPaymentNotConfigured(err)
          ? "Online payment isn't available right now. Your booking is saved as Pending payment — you can view it in My Bookings."
          : getApiErrorMessage(
              err,
              "Could not start the payment. Please try again.",
            ),
      );
    } finally {
      setPaying(false);
    }
  }

  if (!validId) {
    return (
      <StateCard>
        <span className="grid size-11 place-items-center rounded-md bg-red-50 text-red-700">
          <AlertCircle className="size-5" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-semibold tracking-[-0.03em] text-navy">
          Booking not found
        </h1>
        <p className="mt-2 text-sm leading-6 text-navy/65">
          This booking link is not valid. Please open the booking from your
          bookings list.
        </p>
        <Link
          to="/dashboard/passenger/bookings"
          className="mt-6 inline-flex h-10 items-center rounded-md border border-blue bg-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-blue/90"
        >
          Go to My Bookings
        </Link>
      </StateCard>
    );
  }

  if (bookingQuery.isLoading) {
    return (
      <StateCard>
        <div className="flex items-center gap-3 text-sm text-navy/70">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Loading your booking…
        </div>
      </StateCard>
    );
  }

  if (bookingQuery.isError || !booking) {
    const status = errorStatus(bookingQuery.error);
    const unauthorized = status === 401;
    const notFound = status === 404;
    return (
      <StateCard>
        <span className="grid size-11 place-items-center rounded-md bg-red-50 text-red-700">
          <AlertCircle className="size-5" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-semibold tracking-[-0.03em] text-navy">
          {unauthorized
            ? "Please sign in"
            : notFound
              ? "Booking not found"
              : "Could not load this booking"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-navy/65">
          {unauthorized
            ? "Sign in with the account that made this booking to review and pay."
            : notFound
              ? "This booking does not exist or does not belong to your account."
              : getApiErrorMessage(
                  bookingQuery.error,
                  "Something went wrong loading this booking. Please try again.",
                )}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {unauthorized ? (
            <Link
              to={`/sign-in?returnTo=/payment/${bookingId}`}
              className="inline-flex h-10 items-center rounded-md border border-blue bg-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-blue/90"
            >
              Sign in
            </Link>
          ) : status !== 404 ? (
            <button
              type="button"
              onClick={() => bookingQuery.refetch()}
              className="inline-flex h-10 items-center rounded-md border border-blue bg-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-blue/90"
            >
              Try again
            </button>
          ) : null}
          <Link
            to="/dashboard/passenger/bookings"
            className="inline-flex h-10 items-center rounded-md border border-navy/20 bg-white px-5 text-sm font-semibold text-navy transition-colors hover:bg-cloud"
          >
            Go to My Bookings
          </Link>
        </div>
      </StateCard>
    );
  }

  const isPending = booking.status === "PENDING_PAYMENT";

  return (
    <section className="min-h-[calc(100vh-4.5rem)] bg-cream text-navy">
      <div className="mx-auto max-w-3xl px-5 py-10 md:px-8 md:py-14">
        <Link
          to="/dashboard/passenger/bookings"
          className="inline-flex items-center gap-2 text-sm font-medium text-navy/70 transition-colors hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to My Bookings
        </Link>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl font-semibold tracking-[-0.035em] text-navy md:text-4xl">
              Review and pay
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-navy/65">
              Your booking is saved. Check the details below, then continue to
              payment if it is still pending.
            </p>
          </div>
          <BookingStatusBadge status={booking.status} />
        </div>

        <div className="mt-8 rounded-lg border border-navy/15 bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-3 border-b border-navy/10 bg-cloud/40 px-5 py-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-navy text-white">
              <TrainFront className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-heading text-lg font-semibold text-navy">
                {train ? train.name : "Train details unavailable"}
              </h2>
              <p className="mt-0.5 truncate text-xs text-navy/65">
                {train
                  ? `${train.number} · ${train.origin} → ${train.destination}`
                  : `Train ID: ${booking.trainId}`}
              </p>
            </div>
            <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-navy/65">
              <Ticket className="size-3.5" aria-hidden="true" />
              {booking.quantity} ticket{booking.quantity === 1 ? "" : "s"}
            </span>
          </div>

          <dl className="grid gap-3 px-5 py-5 text-sm sm:grid-cols-2">
            <SummaryRow label="Booking ID" value={booking._id} />
            <SummaryRow
              label="Schedule"
              value={
                train
                  ? `${train.departureTime}–${train.arrivalTime} (${train.timezone})`
                  : "—"
              }
            />
            <SummaryRow
              label="Fare per ticket"
              value={train ? formatBdt(train.fare.amountMinor) : "—"}
            />
            <SummaryRow label="Tickets" value={String(booking.quantity)} />
            <SummaryRow
              label="Estimated total"
              value={totalMinor !== null ? formatBdt(totalMinor) : "—"}
            />
            {booking.totalPaid ? (
              <SummaryRow
                label="Amount paid"
                value={formatBdt(booking.totalPaid.amountMinor)}
              />
            ) : null}
            {booking.bookingReference ? (
              <SummaryRow
                label="Reference"
                value={booking.bookingReference}
              />
            ) : null}
            <SummaryRow
              label="Created"
              value={formatDateTime(booking.createdAt)}
            />
          </dl>

          <div className="border-t border-navy/10 px-5 py-5">
            <div className="flex items-center gap-2 text-navy/70">
              <Users className="size-4" aria-hidden="true" />
              <h3 className="font-heading text-base font-semibold text-navy">
                Passengers
              </h3>
            </div>
            <ol className="mt-3 divide-y divide-navy/10 border-y border-navy/10">
              {booking.tickets.map((ticket, index) => (
                <li
                  key={`${ticket.passengerName}-${index}`}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <span className="text-navy">{ticket.passengerName}</span>
                  <span className="font-mono text-xs text-navy/50">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="border-t border-navy/10 px-5 py-5">
            {isPending ? (
              <div className="space-y-4">
                <p className="text-sm leading-6 text-navy/70">
                  No seat is held until payment succeeds. Availability is checked
                  again when the payment is confirmed.
                </p>
                {payError ? (
                  <p
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {payError}
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={handlePay}
                  disabled={paying || totalMinor === null}
                  aria-busy={paying}
                  className="inline-flex h-11 items-center gap-2 rounded-md border border-blue bg-blue px-6 text-sm font-semibold text-white transition-colors hover:bg-blue/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {paying ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  {paying ? "Redirecting…" : "Pay Now"}
                </button>
              </div>
            ) : booking.status === "CONFIRMED" ? (
              <p className="rounded-md border border-lime/50 bg-lime/15 px-4 py-3 text-sm text-navy">
                Payment is confirmed and your seats are booked. No further
                payment is needed.
              </p>
            ) : booking.status === "PAID_UNCONFIRMED" ? (
              <p
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {booking.refundNotice
                  ? REFUND_NOTICE_TEXT
                  : "Payment was received but seats are no longer available. Your money will be refunded."}
              </p>
            ) : (
              <p className="rounded-md border border-navy/15 bg-cream/60 px-4 py-3 text-sm text-navy/70">
                This booking is not awaiting payment. Nothing to pay here.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
