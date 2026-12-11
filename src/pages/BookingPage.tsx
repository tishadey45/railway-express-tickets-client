import { useState } from "react";
import type { FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Minus, Plus, TrainFront } from "lucide-react";

import { getApiErrorMessage } from "@/api/client";
import { FormField } from "@/components/ui/FormField";
import { createBooking, initPayment } from "@/features/booking/api";
import { getTrains } from "@/features/trains/api";
import { formatBdt } from "@/lib/format";
import type { Train } from "@/types/api";

const PENDING_BOOKING_KEY = "railwayExpress.pendingBookingId";
const MIN_QTY = 1;
const MAX_QTY = 100;

export function BookingPage() {
  const trainsQuery = useQuery({ queryKey: ["trains"], queryFn: () => getTrains() });
  const [searchParams] = useSearchParams();

  const [trainId, setTrainId] = useState(
    () => searchParams.get("trainId") ?? "",
  );
  const [quantity, setQuantity] = useState(1);
  const [names, setNames] = useState<string[]>([""]);
  const [submitting, setSubmitting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  // Persisted so a refresh after a failed init does not lead to a duplicate booking.
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(() =>
    typeof window === "undefined"
      ? null
      : window.sessionStorage.getItem(PENDING_BOOKING_KEY),
  );

  const trains: Train[] = trainsQuery.data ?? [];
  const selectedTrain = trains.find((train) => train._id === trainId) ?? null;

  function clearLocalRetry() {
    setPendingBookingId(null);
    setInitError(null);
    window.sessionStorage.removeItem(PENDING_BOOKING_KEY);
  }

  function handleTrainChange(nextId: string) {
    setTrainId(nextId);
    setQuantity(1);
    setNames([""]);
    setError(null);
  }

  function changeQuantity(next: number) {
    const clamped = Math.min(MAX_QTY, Math.max(MIN_QTY, next));
    setQuantity(clamped);
    setNames((prev) => {
      const nextNames = [...prev];
      while (nextNames.length < clamped) nextNames.push("");
      while (nextNames.length > clamped) nextNames.pop();
      return nextNames;
    });
  }

  function setName(index: number, value: string) {
    setNames((prev) => prev.map((name, i) => (i === index ? value : name)));
  }

  function validate(): string | null {
    if (!trainId) return "Please select a train.";
    if (names.length !== quantity) return "Passenger count does not match quantity.";
    if (names.some((name) => name.trim().length === 0)) {
      return "Please enter a passenger name for every ticket.";
    }
    return null;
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
        getApiErrorMessage(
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

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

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
      await startPayment(booking._id);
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
          <p className="mt-2 text-sm text-navy/65">
            Your booking <span className="font-mono">{pendingBookingId}</span>{" "}
            was created but payment has not been completed. Retry the payment
            (do not create another booking), or clear the local retry state
            (this only affects this device and does not cancel the booking).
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
              {paying ? "Redirecting..." : "Retry payment"}
            </button>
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
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 space-y-6 rounded-lg border border-navy/10 bg-white p-6 text-navy shadow-sm"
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
                  {train.destination} — {formatBdt(train.fare.amountMinor)}/seat
                </option>
              ))}
            </select>
            {trainsQuery.isError ? (
              <p className="mt-1.5 text-xs text-red-600">
                Could not load trains. Please try again.
              </p>
            ) : null}
          </div>

          {selectedTrain ? (
            <div className="rounded-md border border-navy/10 bg-cloud/60 p-4 text-sm text-navy/75">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <TrainFront className="size-4 text-navy" aria-hidden="true" />
                <span className="font-medium text-navy">
                  {selectedTrain.name} ({selectedTrain.number})
                </span>
                <span>
                  {selectedTrain.origin} → {selectedTrain.destination}
                </span>
                <span>
                  {selectedTrain.departureTime}–{selectedTrain.arrivalTime}
                </span>
              </div>
              <p className="mt-1 text-xs text-navy/60">
                Fare {formatBdt(selectedTrain.fare.amountMinor)} per seat ·
                advisory seats left{" "}
                {Math.max(
                  0,
                  selectedTrain.capacity - selectedTrain.confirmedCount,
                )}
              </p>
            </div>
          ) : null}

          <div>
            <p className="mb-1.5 text-sm font-medium text-navy/80">Tickets</p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => changeQuantity(quantity - 1)}
                disabled={busy || quantity <= MIN_QTY}
                aria-label="Decrease tickets"
                className="grid size-9 place-items-center rounded-md border border-navy/20 text-navy hover:bg-cloud disabled:opacity-50"
              >
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <span className="min-w-10 text-center text-base font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => changeQuantity(quantity + 1)}
                disabled={busy || quantity >= MAX_QTY}
                aria-label="Increase tickets"
                className="grid size-9 place-items-center rounded-md border border-navy/20 text-navy hover:bg-cloud disabled:opacity-50"
              >
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {names.map((name, index) => (
              <FormField
                key={index}
                name={`passenger-${index}`}
                label={`Passenger ${index + 1} name`}
                type="text"
                value={name}
                onChange={(event) => setName(index, event.target.value)}
                placeholder="Full name"
                disabled={busy}
              />
            ))}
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

          <button
            type="submit"
            disabled={busy || !trainId}
            className="w-full rounded-md border border-blue bg-blue px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? "Creating booking..."
              : paying
                ? "Starting payment..."
                : "Create booking & pay"}
          </button>
        </form>
      )}
    </section>
  );
}