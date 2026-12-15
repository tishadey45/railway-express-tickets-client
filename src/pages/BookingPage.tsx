import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { Minus, Plus, TrainFront } from "lucide-react";

import { getApiErrorMessage } from "@/api/client";
import { FormField } from "@/components/ui/FormField";
import { createBooking, initPayment, isPaymentNotConfigured } from "@/features/booking/api";
import { getTrains } from "@/features/trains/api";
import { authClient } from "@/lib/auth-client";
import { formatBdt } from "@/lib/format";
import type { Train } from "@/types/api";

const PENDING_BOOKING_KEY = "railwayExpress.pendingBookingId";
const MIN_QTY = 1;
const MAX_QTY = 100;

interface BookingSummary {
  id: string;
  trainLabel: string;
  route: string;
  schedule: string;
  quantity: number;
  totalMinor: number;
  passengers: string[];
}

export function BookingPage() {
  const queryClient = useQueryClient();
  const trainsQuery = useQuery({ queryKey: ["trains"], queryFn: () => getTrains() });
  const { data: session } = authClient.useSession();
  const accountName = session?.user?.name ?? "";
  const [searchParams] = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);

  const [trainId, setTrainId] = useState(
    () => searchParams.get("trainId") ?? "",
  );
  const [quantity, setQuantity] = useState(1);
  const [names, setNames] = useState<string[]>([""]);
  const [nameErrors, setNameErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const [summary, setSummary] = useState<BookingSummary | null>(null);
  // Persisted so a refresh after a failed init does not lead to a duplicate booking.
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(() =>
    typeof window === "undefined"
      ? null
      : window.sessionStorage.getItem(PENDING_BOOKING_KEY),
  );

  const trains: Train[] = trainsQuery.data ?? [];
  const selectedTrain = trains.find((train) => train._id === trainId) ?? null;

  // Advisory availability only (the server re-checks after payment succeeds).
  const seatsLeft = selectedTrain
    ? Math.max(0, selectedTrain.capacity - selectedTrain.confirmedCount)
    : 0;
  const seatsUnavailable = Boolean(selectedTrain) && seatsLeft < 1;
  const maxQuantity = selectedTrain
    ? Math.max(MIN_QTY, Math.min(MAX_QTY, seatsLeft))
    : MAX_QTY;

  // Pre-fill the first passenger from the signed-in account (e.g. "One Two").
  useEffect(() => {
    if (!accountName) return;
    setNames((previous) => {
      if (previous.length === 0) return [accountName];
      if (previous[0].trim() !== "") return previous;
      return previous.map((name, index) => (index === 0 ? accountName : name));
    });
  }, [accountName]);

  function clearLocalRetry() {
    setPendingBookingId(null);
    setInitError(null);
    setSummary(null);
    window.sessionStorage.removeItem(PENDING_BOOKING_KEY);
  }

  function handleTrainChange(nextId: string) {
    setTrainId(nextId);
    setQuantity(1);
    setNames([accountName]);
    setNameErrors([]);
    setError(null);
  }

  function changeQuantity(next: number) {
    const safeNext = Number.isFinite(next) ? next : MIN_QTY;
    const clamped = Math.min(maxQuantity, Math.max(MIN_QTY, safeNext));
    setQuantity(clamped);
    setNames((prev) => {
      const nextNames = [...prev];
      while (nextNames.length < clamped) nextNames.push("");
      while (nextNames.length > clamped) nextNames.pop();
      if (nextNames.length > 0 && nextNames[0].trim() === "" && accountName) {
        nextNames[0] = accountName;
      }
      return nextNames;
    });
    setNameErrors((prev) => {
      const nextErrors = [...prev];
      while (nextErrors.length < clamped) nextErrors.push("");
      while (nextErrors.length > clamped) nextErrors.pop();
      return nextErrors;
    });
  }

  function setName(index: number, value: string) {
    setNames((prev) => prev.map((name, i) => (i === index ? value : name)));
    setNameErrors((prev) =>
      prev[index]
        ? prev.map((message, i) => (i === index ? "" : message))
        : prev,
    );
  }

  function validate(): { fieldErrors: string[]; general: string | null } {
    const fieldErrors = names.map((name) =>
      name.trim().length === 0 ? "Enter this passenger's name." : "",
    );

    if (!trainId) {
      return { fieldErrors, general: "Please select a train." };
    }
    if (seatsUnavailable) {
      return {
        fieldErrors,
        general: "There are no seats left on this train.",
      };
    }
    if (quantity > seatsLeft) {
      return {
        fieldErrors,
        general: `Only ${seatsLeft} seat(s) remain on this train.`,
      };
    }
    if (fieldErrors.some((message) => message)) {
      return {
        fieldErrors,
        general: "Please enter a passenger name for every ticket.",
      };
    }
    return { fieldErrors, general: null };
  }

  async function startPayment(bookingId: string) {
    setPaying(true);
    setInitError(null);
    try {
      const { gatewayUrl } = await initPayment(bookingId);
      // Hand off to the hosted gateway. No success is assumed here.
      window.location.assign(gatewayUrl);
    } catch (err) {
      setInitError(
        isPaymentNotConfigured(err)
          ? "Online payment isn't available right now. Your booking is saved as Pending payment — open My Bookings to view it."
          : getApiErrorMessage(
              err,
              "Could not start the payment. Your booking was created — retry payment below.",
            ),
      );
    } finally {
      setPaying(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || pendingBookingId) return;

    const { fieldErrors, general } = validate();
    setNameErrors(fieldErrors);
    setError(general);

    if (general) {
      const firstEmpty = fieldErrors.findIndex((message) => message);
      if (firstEmpty >= 0) {
        formRef.current
          ?.querySelector<HTMLInputElement>(`[name="passenger-${firstEmpty}"]`)
          ?.focus();
      }
      return;
    }

    if (!selectedTrain) return;

    setSubmitting(true);
    setError(null);
    setInitError(null);

    try {
      const booking = await createBooking({
        trainId,
        quantity,
        tickets: names.map((name) => ({ passengerName: name.trim() })),
      });
      setPendingBookingId(booking._id);
      window.sessionStorage.setItem(PENDING_BOOKING_KEY, booking._id);
      setSummary({
        id: booking._id,
        trainLabel: `${selectedTrain.name} (${selectedTrain.number})`,
        route: `${selectedTrain.origin} → ${selectedTrain.destination}`,
        schedule: `${selectedTrain.departureTime}–${selectedTrain.arrivalTime} (Asia/Dhaka)`,
        quantity,
        totalMinor: selectedTrain.fare.amountMinor * quantity,
        passengers: names.map((name) => name.trim()),
      });
      // Refresh "My bookings" so the new booking appears without a manual reload.
      await queryClient.invalidateQueries({ queryKey: ["myBookings"] });
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Could not create the booking. Please try again."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  const busy = submitting || paying;
  const estimatedTotalMinor = selectedTrain
    ? selectedTrain.fare.amountMinor * quantity
    : 0;

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-10 md:py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime">
        Book a train
      </p>
      <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-white md:text-4xl">
        Choose your journey
      </h1>
      <p className="mt-3 text-sm leading-6 text-white/70">
        Select a train, number of tickets, and passenger names. The final amount
        is calculated and verified by the server.
      </p>

      {error ? (
        <p
          role="alert"
          className="mt-6 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      {pendingBookingId ? (
        <div className="mt-8 rounded-lg border border-navy/10 bg-white p-6 text-navy shadow-sm">
          <h2 className="font-heading text-lg font-semibold">
            Booking created — payment required
          </h2>

          {summary ? (
            <div className="mt-4 rounded-md border border-navy/10 bg-cloud/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-navy/60">
                Booking summary
              </p>
              <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col">
                  <dt className="text-navy/60">Booking ID</dt>
                  <dd className="font-mono text-navy">{summary.id}</dd>
                </div>
                <div className="flex flex-col">
                  <dt className="text-navy/60">Train</dt>
                  <dd className="font-medium text-navy">{summary.trainLabel}</dd>
                </div>
                <div className="flex flex-col">
                  <dt className="text-navy/60">Route</dt>
                  <dd className="text-navy">{summary.route}</dd>
                </div>
                <div className="flex flex-col">
                  <dt className="text-navy/60">Schedule</dt>
                  <dd className="text-navy">{summary.schedule}</dd>
                </div>
                <div className="flex flex-col">
                  <dt className="text-navy/60">
                    Passengers ({summary.quantity})
                  </dt>
                  <dd className="text-navy">{summary.passengers.join(", ")}</dd>
                </div>
                <div className="flex flex-col">
                  <dt className="text-navy/60">Total fare</dt>
                  <dd className="font-semibold text-navy">
                    {formatBdt(summary.totalMinor)}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <p className="mt-2 text-sm text-navy/65">
              Your booking <span className="font-mono">{pendingBookingId}</span>{" "}
              was created but payment has not been completed.
            </p>
          )}

          <p className="mt-4 text-sm text-navy/65">
            Payment has not been completed. Continue to the gateway to pay, or
            clear the local retry state (this only affects this device and does
            not cancel the booking).
          </p>

          {initError ? (
            <p
              role="alert"
              className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {initError}
            </p>
          ) : null}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => startPayment(pendingBookingId)}
              disabled={paying}
              className="rounded-md border border-blue bg-blue px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {paying
                ? "Redirecting..."
                : summary
                  ? "Continue to payment"
                  : "Retry payment"}
            </button>
            <Link
              to="/dashboard/passenger/bookings"
              className="inline-flex items-center rounded-md border border-navy/20 bg-white px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-cloud"
            >
              View My Bookings
            </Link>
            <button
              type="button"
              onClick={clearLocalRetry}
              disabled={paying}
              className="rounded-md border border-navy/20 bg-white px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-cloud disabled:opacity-60"
            >
              Clear local retry state
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 overflow-hidden rounded-lg border border-navy/15 bg-white text-navy shadow-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-navy/10 bg-cream px-5 py-3">
            <h2 className="font-heading text-lg font-semibold text-navy">
              Passenger details
            </h2>
            <p className="text-xs text-navy/70">
              Amount is verified by the server
            </p>
          </div>

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            className="space-y-6 p-5 md:p-7"
          >
            <div>
              <label
                htmlFor="train-select"
                className="mb-1.5 block text-sm font-medium text-navy/80"
              >
                Train
              </label>
              <select
                id="train-select"
                value={trainId}
                onChange={(event) => handleTrainChange(event.target.value)}
                disabled={trainsQuery.isLoading || busy}
                className="w-full rounded-md border border-navy/20 bg-white px-3 py-2.5 text-sm text-navy outline-none transition-colors focus:border-blue focus:ring-1 focus:ring-blue/40 disabled:opacity-60"
              >
                <option value="">
                  {trainsQuery.isLoading ? "Loading trains..." : "Select a train"}
                </option>
                {trains.map((train) => (
                  <option key={train._id} value={train._id}>
                    {train.name} ({train.number}) — {train.origin} →{" "}
                    {train.destination} — {formatBdt(train.fare.amountMinor)}
                    /seat
                  </option>
                ))}
              </select>
              {trainsQuery.isError ? (
                <p className="mt-1.5 text-xs text-red-600">
                  Could not load trains. Please try again.
                </p>
              ) : null}
            </div>

            <dl className="grid gap-px overflow-hidden rounded-md border border-navy/10 bg-navy/10 sm:grid-cols-3">
              <div className="bg-white px-4 py-3">
                <dt className="text-xs text-navy/60">Route</dt>
                <dd className="mt-1 font-heading text-base font-semibold text-navy">
                  {selectedTrain
                    ? `${selectedTrain.origin} → ${selectedTrain.destination}`
                    : "Select a train"}
                </dd>
              </div>
              <div className="bg-white px-4 py-3">
                <dt className="text-xs text-navy/60">Departure</dt>
                <dd className="mt-1 font-heading text-base font-semibold text-navy">
                  {selectedTrain
                    ? `${selectedTrain.departureTime}–${selectedTrain.arrivalTime}`
                    : "—"}
                </dd>
              </div>
              <div className="bg-white px-4 py-3">
                <dt className="text-xs text-navy/60">Seats left</dt>
                <dd className="mt-1 font-heading text-base font-semibold text-navy">
                  {selectedTrain ? seatsLeft : "—"}
                  <span className="ml-1 font-sans text-xs font-normal text-navy/60">
                    advisory
                  </span>
                </dd>
              </div>
            </dl>

            {selectedTrain ? (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-navy/70">
                <TrainFront className="size-4 text-navy" aria-hidden="true" />
                <span className="font-medium text-navy">
                  {selectedTrain.name} ({selectedTrain.number})
                </span>
                <span>· Fare {formatBdt(selectedTrain.fare.amountMinor)} per seat</span>
              </p>
            ) : null}

            <div className="grid gap-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
              <div>
                <p className="mb-1.5 text-sm font-medium text-navy/80">
                  Ticket quantity
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => changeQuantity(quantity - 1)}
                    disabled={busy || quantity <= MIN_QTY}
                    aria-label="Remove one ticket"
                    className="grid size-11 shrink-0 place-items-center rounded-md border border-navy/20 text-navy transition-colors hover:border-blue hover:text-blue disabled:pointer-events-none disabled:opacity-40"
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </button>
                  <input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min={MIN_QTY}
                    max={maxQuantity}
                    step={1}
                    inputMode="numeric"
                    value={quantity}
                    onChange={(event) =>
                      changeQuantity(Number.parseInt(event.target.value, 10))
                    }
                    disabled={busy || seatsUnavailable}
                    className="h-11 w-16 rounded-md border border-navy/20 bg-white text-center text-base font-semibold text-navy outline-none transition-colors focus:border-blue focus:ring-2 focus:ring-blue/20 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => changeQuantity(quantity + 1)}
                    disabled={busy || seatsUnavailable || quantity >= maxQuantity}
                    aria-label="Add one ticket"
                    className="grid size-11 shrink-0 place-items-center rounded-md border border-navy/20 text-navy transition-colors hover:border-blue hover:text-blue disabled:pointer-events-none disabled:opacity-40"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-2 text-xs text-navy/65">
                  Choose 1 to {maxQuantity} ticket{maxQuantity === 1 ? "" : "s"}.
                  Availability is advisory until payment succeeds.
                </p>
                {selectedTrain ? (
                  seatsUnavailable ? (
                    <p className="mt-2 text-xs font-medium text-red-600">
                      There are no seats left on this train.
                    </p>
                  ) : quantity >= maxQuantity ? (
                    <p className="mt-2 text-xs text-navy/60">
                      Only {seatsLeft} seat(s) remain on this train.
                    </p>
                  ) : null
                ) : null}
              </div>

              <div>
                <p className="text-sm font-medium text-navy/80">
                  Passenger names
                </p>
                <p className="mt-1 text-xs text-navy/65">
                  One name for each ticket, exactly as it should appear on the
                  ticket.
                </p>
                <div className="mt-3 space-y-4">
                  {names.map((name, index) => (
                    <FormField
                      key={index}
                      name={`passenger-${index}`}
                      label={
                        index === 0
                          ? "Passenger 1 (you)"
                          : `Passenger ${index + 1} name`
                      }
                      hint={
                        index === 0
                          ? "Pre-filled from your account. Edit it if needed."
                          : undefined
                      }
                      type="text"
                      value={name}
                      onChange={(event) => setName(index, event.target.value)}
                      placeholder="Full name"
                      error={nameErrors[index] || undefined}
                      disabled={busy}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-md border border-navy/10 bg-cloud/60 p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-navy/70">Tickets</span>
                <span className="font-medium text-navy">{quantity}</span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-navy/70">Estimated total</span>
                <span className="font-semibold text-navy">
                  {formatBdt(estimatedTotalMinor)}
                </span>
              </div>
              <p className="mt-2 text-xs text-navy/55">
                Estimate only. The server calculates and verifies the payable
                amount; the grid totals are not sent to the gateway.
              </p>
            </div>

            <div className="flex flex-col gap-3 border-t border-navy/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-navy/65">
                Review the details, then continue to payment. Seats are
                confirmed only after payment succeeds.
              </p>
              <button
                type="submit"
                disabled={busy || !trainId || seatsUnavailable}
                className="h-12 w-full rounded-md border border-blue bg-blue px-7 text-sm font-semibold text-white transition-colors hover:bg-blue/90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {submitting ? "Creating booking..." : "Review booking details"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
