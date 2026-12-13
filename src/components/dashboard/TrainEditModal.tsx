import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { AlertCircle, Loader2 } from "lucide-react";

import { getApiErrorMessage } from "@/api/client";
import { Modal } from "@/components/ui/Modal";
import { TrainFormFields } from "@/components/dashboard/TrainFormFields";
import { updateTrain } from "@/features/trains/api";
import {
  draftToPayload,
  trainToDraft,
  validateTrainDraft,
  type TrainDraft,
  type TrainFieldErrors,
} from "@/features/trains/form";
import type { Train } from "@/types/api";

interface TrainEditModalProps {
  train: Train;
  onClose: () => void;
}

/**
 * Edit dialog. Reuses the shared train fields/validation from the create form,
 * PATCHes the train, then refreshes the list. Creator/capacity stay server-owned.
 */
export function TrainEditModal({ train, onClose }: TrainEditModalProps) {
  const queryClient = useQueryClient();
  const formRef = useRef<HTMLFormElement>(null);

  const [draft, setDraft] = useState<TrainDraft>(() => trainToDraft(train));
  const [errors, setErrors] = useState<TrainFieldErrors>({});
  const [pending, setPending] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function update(key: keyof TrainDraft, value: string) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setSaveError(null);
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const nextErrors = validateTrainDraft(draft);
    setErrors(nextErrors);
    setSaveError(null);

    const firstInvalid = (Object.keys(nextErrors) as (keyof TrainDraft)[])[0];
    if (firstInvalid) {
      formRef.current
        ?.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)
        ?.focus();
      return;
    }

    setPending(true);
    try {
      await updateTrain(train._id, draftToPayload(draft));
      toast.success("Train updated.");
      await queryClient.invalidateQueries({ queryKey: ["trains"] });
      onClose();
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        "The train could not be updated. Please try again.",
      );
      setSaveError(message);
      toast.error(message);
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal title="Edit train" size="lg" onClose={pending ? () => {} : onClose}>
      <form ref={formRef} onSubmit={handleSubmit} noValidate>
        <TrainFormFields
          draft={draft}
          errors={errors}
          onChange={update}
          disabled={pending}
        />

        {saveError ? (
          <div
            role="alert"
            className="mt-5 flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <p>{saveError}</p>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-navy/10 pt-5">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-md border border-navy/20 bg-white px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-cloud disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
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
            {pending ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
