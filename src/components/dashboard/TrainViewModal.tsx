import { Modal } from "@/components/ui/Modal";
import { formatBdt } from "@/lib/format";
import type { Train } from "@/types/api";

interface TrainViewModalProps {
  train: Train;
  onClose: () => void;
  onEdit: () => void;
}

/** Read-only details dialog. Creator info is not exposed by the API. */
export function TrainViewModal({ train, onClose, onEdit }: TrainViewModalProps) {
  const seatsLeft = Math.max(0, train.capacity - train.confirmedCount);

  const details: Array<[string, string]> = [
    ["Train number", train.number],
    ["Route", `${train.origin} → ${train.destination}`],
    ["Schedule", `${train.departureTime} – ${train.arrivalTime}`],
    ["Timezone", train.timezone],
    ["Fare", formatBdt(train.fare.amountMinor)],
    ["Total seats", String(train.capacity)],
    ["Available seats", String(seatsLeft)],
  ];

  return (
    <Modal
      title={train.name}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-md border border-navy/20 bg-white px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-cloud"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-2 rounded-md border border-blue bg-blue px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue/90"
          >
            Edit train
          </button>
        </>
      }
    >
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {details.map(([label, value]) => (
          <div key={label} className="flex flex-col">
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-navy/60">
              {label}
            </dt>
            <dd className="mt-1 text-sm text-navy">{value}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
