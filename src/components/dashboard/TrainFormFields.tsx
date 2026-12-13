import { FormField } from "@/components/ui/FormField";
import { cn } from "@/lib/cn";
import {
  MAX_NAME,
  MAX_NUMBER,
  MAX_STATION,
  type TrainDraft,
  type TrainFieldErrors,
} from "@/features/trains/form";

interface TrainFormFieldsProps {
  draft: TrainDraft;
  errors: TrainFieldErrors;
  onChange: (key: keyof TrainDraft, value: string) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * The shared two-column train field grid, used by both the create form and the
 * edit modal so fields, validation messages, and styling stay identical.
 */
export function TrainFormFields({
  draft,
  errors,
  onChange,
  disabled = false,
  className,
}: TrainFormFieldsProps) {
  return (
    <div className={cn("grid gap-5 md:grid-cols-2", className)}>
      <FormField
        id="train-name"
        name="name"
        label="Train name"
        hint="For example, Dhaka Express."
        error={errors.name}
        value={draft.name}
        onChange={(event) => onChange("name", event.target.value)}
        placeholder="Dhaka Express"
        autoComplete="off"
        maxLength={MAX_NAME}
        disabled={disabled}
      />

      <FormField
        id="train-number"
        name="number"
        label="Train number"
        hint="For example, EX-101."
        error={errors.number}
        value={draft.number}
        onChange={(event) => onChange("number", event.target.value)}
        placeholder="EX-101"
        autoComplete="off"
        maxLength={MAX_NUMBER}
        disabled={disabled}
      />

      <FormField
        id="train-origin"
        name="origin"
        label="Origin"
        error={errors.origin}
        value={draft.origin}
        onChange={(event) => onChange("origin", event.target.value)}
        placeholder="Dhaka"
        autoComplete="off"
        maxLength={MAX_STATION}
        disabled={disabled}
      />

      <FormField
        id="train-destination"
        name="destination"
        label="Destination"
        error={errors.destination}
        value={draft.destination}
        onChange={(event) => onChange("destination", event.target.value)}
        placeholder="Chattogram"
        autoComplete="off"
        maxLength={MAX_STATION}
        disabled={disabled}
      />

      <FormField
        id="train-departure"
        name="departureTime"
        type="time"
        label="Departure time"
        hint="Bangladesh time (Asia/Dhaka)."
        error={errors.departureTime}
        value={draft.departureTime}
        onChange={(event) => onChange("departureTime", event.target.value)}
        disabled={disabled}
      />

      <FormField
        id="train-arrival"
        name="arrivalTime"
        type="time"
        label="Arrival time"
        hint="Bangladesh time (Asia/Dhaka)."
        error={errors.arrivalTime}
        value={draft.arrivalTime}
        onChange={(event) => onChange("arrivalTime", event.target.value)}
        disabled={disabled}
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
        onChange={(event) => onChange("fare", event.target.value)}
        placeholder="850"
        disabled={disabled}
      />

      <FormField
        id="train-capacity"
        name="capacity"
        label="Capacity"
        hint="Fixed at 100 by the system. It is not sent with the form and cannot be edited."
        value="100 seats"
        disabled
      />
    </div>
  );
}
