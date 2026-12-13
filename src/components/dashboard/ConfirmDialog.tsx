import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";

import { Modal } from "@/components/ui/Modal";

interface ConfirmDialogProps {
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  pendingLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Generic destructive-action confirmation dialog built on `Modal`. */
export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  pendingLabel = "Working...",
  pending = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      title={title}
      onClose={pending ? () => {} : onCancel}
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-md border border-navy/20 bg-white px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-cloud disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            aria-busy={pending}
            className="inline-flex items-center gap-2 rounded-md border border-red-600 bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            {pending ? pendingLabel : confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm leading-6 text-navy/80">{message}</p>
    </Modal>
  );
}
