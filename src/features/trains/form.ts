import type { CreateTrainInput } from "@/features/trains/api";
import type { Train } from "@/types/api";

export const MAX_NAME = 80;
export const MAX_NUMBER = 40;
export const MAX_STATION = 80;

/** Editable train fields as raw input strings (the create/edit form state). */
export interface TrainDraft {
  name: string;
  number: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  fare: string;
}

export type TrainFieldErrors = Partial<Record<keyof TrainDraft, string>>;

export const EMPTY_TRAIN_DRAFT: TrainDraft = {
  name: "",
  number: "",
  origin: "",
  destination: "",
  departureTime: "",
  arrivalTime: "",
  fare: "",
};

/** Shared client-side validation used by the create form and the edit modal. */
export function validateTrainDraft(draft: TrainDraft): TrainFieldErrors {
  const errors: TrainFieldErrors = {};

  if (!draft.name.trim()) errors.name = "Enter the train name.";
  if (!draft.number.trim()) errors.number = "Enter the train number.";
  if (!draft.origin.trim()) errors.origin = "Enter the origin station.";
  if (!draft.destination.trim())
    errors.destination = "Enter the destination station.";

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

/** Builds the backend payload from a draft (BDT → poisha minor units). */
export function draftToPayload(draft: TrainDraft): CreateTrainInput {
  return {
    name: draft.name.trim(),
    number: draft.number.trim(),
    origin: draft.origin.trim(),
    destination: draft.destination.trim(),
    departureTime: draft.departureTime,
    arrivalTime: draft.arrivalTime,
    fare: {
      amountMinor: Math.round(Number(draft.fare) * 100),
      currency: "BDT",
    },
  };
}

/** Seeds a draft from an existing train so the edit modal can be pre-filled. */
export function trainToDraft(train: Train): TrainDraft {
  return {
    name: train.name,
    number: train.number,
    origin: train.origin,
    destination: train.destination,
    departureTime: train.departureTime,
    arrivalTime: train.arrivalTime,
    fare: String(train.fare.amountMinor / 100),
  };
}
