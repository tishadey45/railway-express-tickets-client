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
import { TrainFormFields } from "@/components/dashboard/TrainFormFields";
import { createTrain } from "@/features/trains/api";
import {
  EMPTY_TRAIN_DRAFT,
  draftToPayload,
  validateTrainDraft,
  type TrainDraft,
  type TrainFieldErrors,
} from "@/features/trains/form";

/**
 * Staff-only train creation form. Talks to `POST /api/v1/train` through the
 * shared Axios client (session cookie included) and refreshes the train
 * queries once a train is saved. Fields/validation are shared with
 * `TrainEditModal`.
 */
export function TrainForm() {
  const queryClient = useQueryClient();
  const formRef = useRef<HTMLFormElement>(null);

  const [draft, setDraft] = useState<TrainDraft>(EMPTY_TRAIN_DRAFT);
  const [errors, setErrors] = useState<TrainFieldErrors>({});
  const [pending, setPending] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ draft: TrainDraft; amountMinor: number } | null>(
    null,
  );

  function update(key: keyof TrainDraft, value: string) {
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
    setDraft(EMPTY_TRAIN_DRAFT);
    setErrors({});
    setSaveError(null);
    setSaved(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const nextErrors = validateTrainDraft(draft);
    setErrors(nextErrors);
    setSaveError(null);

    const firstInvalid = (Object.keys(nextErrors) as (keyof TrainDraft)[])[0];
    if (firstInvalid) {
      setSaved(null);
      formRef.current
        ?.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)
        ?.focus();
      return;
    }

    const payload = draftToPayload(draft);
    const amountMinor = payload.fare.amountMinor;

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
      setDraft(EMPTY_TRAIN_DRAFT);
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
        className="rounded-lg border border-navy/10 bg-white p-6 text-navy shadow-sm md:p-8"
      >
        <div>
          <h2 className="font-heading text-lg font-semibold text-navy">
            New train
          </h2>
          <p className="mt-1 text-sm text-navy/60">
            Enter the route, schedule, and fare. All times are Bangladesh time
            (Asia/Dhaka).
          </p>
        </div>

        <TrainFormFields
          draft={draft}
          errors={errors}
          onChange={update}
          disabled={pending}
          className="mt-6"
        />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-navy/10 pt-5">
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
              View all trains
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
