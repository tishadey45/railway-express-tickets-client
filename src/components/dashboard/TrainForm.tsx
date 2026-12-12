import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
} from "lucide-react";

import { getApiErrorMessage } from "@/api/client";
import { FormField } from "@/components/ui/FormField";
import { createTrain } from "@/features/trains/api";

const MAX_NAME = 80;
const MAX_NUMBER = 40;
const MAX_STATION = 80;

interface Draft {
  name: string;
  number: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  fare: string;
}

type FieldErrors = Partial<Record<keyof Draft, string>>;

const EMPTY_DRAFT: Draft = {
  name: "",
  number: "",
  origin: "",
  destination: "",
  departureTime: "",
  arrivalTime: "",
  fare: "",
};

function validate(draft: Draft): FieldErrors {
  const errors: FieldErrors = {};

  if (!draft.name.trim()) errors.name = "Enter the train name.";
  if (!draft.number.trim()) errors.number = "Enter the train number.";
  if (!draft.origin.trim()) errors.origin = "Enter the origin station.";
  if (!draft.destination.trim()) errors.destination = "Enter the destination station.";

  if (
    !errors.origin &&
    !errors.destination &&
    draft.origin.trim().toLowerCase() === draft.destination.trim().toLowerCase()
  ) {
    errors.destination = "Destination must be different from the origin.";
  }

  if (!draft.departureTime) errors.departureTime = "Choose the departure time.";
  if (!draft.arrivalTime) errors.arrivalTime = "Choose the arrival time.";
  if (
    !errors.departureTime &&
    !errors.arrivalTime &&
    draft.departureTime === draft.arrivalTime
  ) {
    errors.arrivalTime = "Arrival time must differ from the departure time.";
  }

  const fare = Number(draft.fare);
  if (!draft.fare.trim()) {
    errors.fare = "Enter the fare in BDT.";
  } else if (!Number.isFinite(fare) || fare <= 0) {
    errors.fare = "Enter a fare greater than 0.";
  } else if (!Number.isSafeInteger(Math.round(fare * 100))) {
    errors.fare = "Enter a smaller fare amount.";
  }

  return errors;
}

/**
 * Staff-only train creation form. Talks to `POST /api/v1/train` through the
 * shared Axios client (session cookie included) and refreshes the train
 * queries once a train is saved.
 */
export function TrainForm() {
  const queryClient = useQueryClient();
  const formRef = useRef<HTMLFormElement>(null);

  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ draft: Draft; amountMinor: number } | null>(
    null,
  );

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setSaved(null);
    setSaveError(null);
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  function handleClear() {
    setDraft(EMPTY_DRAFT);
    setErrors({});
    setSaveError(null);
    setSaved(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const nextErrors = validate(draft);
    setErrors(nextErrors);
    setSaveError(null);

    const firstInvalid = (Object.keys(nextErrors) as (keyof Draft)[])[0];
    if (firstInvalid) {
      setSaved(null);
      formRef.current
        ?.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)
        ?.focus();
      return;
    }

    const amountMinor = Math.round(Number(draft.fare) * 100);
    const payload = {
      name: draft.name.trim(),
      number: draft.number.trim(),
      origin: draft.origin.trim(),
      destination: draft.destination.trim(),
      departureTime: draft.departureTime,
      arrivalTime: draft.arrivalTime,
      fare: { amountMinor, currency: "BDT" as const },
    };

    setPending(true);
    try {
      await createTrain(payload);
      setSaved({
        draft: {
          name: payload.name,
          number: payload.number,
          origin: payload.origin,
          destination: payload.destination,
          departureTime: payload.departureTime,
          arrivalTime: payload.arrivalTime,
          fare: draft.fare,
        },
        amountMinor,
      });
      setDraft(EMPTY_DRAFT);
      setErrors({});
      await queryClient.invalidateQueries({ queryKey: ["trains"] });
    } catch (err) {
      setSaveError(
        getApiErrorMessage(err, "The train could not be saved. Please try again."),
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="rounded-lg border border-navy/10 bg-white p-6 text-navy shadow-sm"
      >
        <div>
          <h2 className="font-heading text-lg font-semibold text-navy">
            New train
          </h2>
          <p className="mt-1 text-sm text-navy/60">
            Enter the route, schedule, and fare. All times are Bangladesh time
            (Asia/Dhaka). The train is saved with your account as its creator.
          </p>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <FormField
            id="train-name"
            name="name"
            label="Train name"
            hint="For example, Dhaka Express."
            error={errors.name}
            value={draft.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Dhaka Express"
            autoComplete="off"
            maxLength={MAX_NAME}
            disabled={pending}
          />

          <FormField
            id="train-number"
            name="number"
            label="Train number"
            hint="For example, EX-101."
            error={errors.number}
            value={draft.number}
            onChange={(event) => update("number", event.target.value)}
            placeholder="EX-101"
            autoComplete="off"
            maxLength={MAX_NUMBER}
            disabled={pending}
          />

          <FormField
            id="train-origin"
            name="origin"
            label="Origin"
            error={errors.origin}
            value={draft.origin}
            onChange={(event) => update("origin", event.target.value)}
            placeholder="Dhaka"
            autoComplete="off"
            maxLength={MAX_STATION}
            disabled={pending}
          />

          <FormField
            id="train-destination"
            name="destination"
            label="Destination"
            error={errors.destination}
            value={draft.destination}
            onChange={(event) => update("destination", event.target.value)}
            placeholder="Chattogram"
            autoComplete="off"
            maxLength={MAX_STATION}
            disabled={pending}
          />

          <FormField
            id="train-departure"
            name="departureTime"
            type="time"
            label="Departure time"
            hint="Bangladesh time (Asia/Dhaka)."
            error={errors.departureTime}
            value={draft.departureTime}
            onChange={(event) => update("departureTime", event.target.value)}
            disabled={pending}
          />

          <FormField
            id="train-arrival"
            name="arrivalTime"
            type="time"
            label="Arrival time"
            hint="Bangladesh time (Asia/Dhaka)."
            error={errors.arrivalTime}
            value={draft.arrivalTime}
            onChange={(event) => update("arrivalTime", event.target.value)}
            disabled={pending}
          />

          <FormField
            id="train-fare"
            name="fare"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            label="Fare (BDT)"
            hint="Whole taka or decimals, for example 850 or 850.50."
            error={errors.fare}
            value={draft.fare}
            onChange={(event) => update("fare", event.target.value)}
            placeholder="850"
            disabled={pending}
          />

          <FormField
            id="train-capacity"
            name="capacity"
            label="Capacity"
            hint="Fixed at 100 by the system. It is not sent with the form and cannot be edited."
            value="100 seats"
            readOnly
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleClear}
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-md border border-navy/20 bg-white px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-cloud disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Clear form
          </button>
          <button
            type="submit"
            disabled={pending}
            aria-busy={pending}
            className="inline-flex items-center gap-2 rounded-md border border-blue bg-blue px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            {pending ? "Saving..." : "Create train"}
          </button>
        </div>
      </form>

      {saveError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>{saveError}</p>
        </div>
      ) : null}

      {saved ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-md border border-lime/60 bg-lime/15 p-4 text-sm text-navy"
        >
          <CheckCircle2
            className="mt-0.5 size-5 shrink-0 text-navy"
            aria-hidden="true"
          />
          <div className="space-y-3">
            <div>
              <p className="font-semibold">Train saved.</p>
              <p className="mt-1 text-navy/70">
                The train is in the system and owned by your account, so you can
                edit it later.
              </p>
            </div>

            <dl className="grid gap-x-6 gap-y-1.5 text-navy/80 sm:grid-cols-2">
              <div className="flex gap-2">
                <dt className="font-medium">Name:</dt>
                <dd>{saved.draft.name}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium">Number:</dt>
                <dd>{saved.draft.number}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium">Route:</dt>
                <dd>
                  {saved.draft.origin} → {saved.draft.destination}
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium">Time:</dt>
                <dd>
                  {saved.draft.departureTime} – {saved.draft.arrivalTime}{" "}
                  (Asia/Dhaka)
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium">Fare:</dt>
                <dd>
                  BDT {Number(saved.draft.fare).toFixed(2)} (
                  {saved.amountMinor} minor units)
                </dd>
              </div>
            </dl>

            <Link
              to="/dashboard/trains"
              className="inline-flex items-center gap-2 rounded-md border border-navy/25 bg-white px-3 py-2 text-sm font-medium text-navy transition-colors hover:border-navy/45 hover:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              Create another
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
