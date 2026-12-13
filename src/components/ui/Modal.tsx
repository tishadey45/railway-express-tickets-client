import { useEffect } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  /** Wider dialog for the edit form. */
  size?: "md" | "lg";
}

/**
 * Minimal accessible dialog: rendered in a portal, closes on Escape or an
 * overlay click, locks body scroll, and exposes `role="dialog"`.
 */
export function Modal({ title, onClose, children, footer, size = "md" }: ModalProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return createPortal(
    <div
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy/60 p-4 sm:items-center"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={
          "w-full rounded-lg border border-navy/10 bg-white text-navy shadow-xl " +
          (size === "lg" ? "max-w-2xl" : "max-w-lg")
        }
      >
        <div className="flex items-center justify-between gap-4 border-b border-navy/10 px-6 py-4">
          <h2 className="font-heading text-lg font-semibold text-navy">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid size-8 shrink-0 place-items-center rounded-md text-navy/60 transition-colors hover:bg-cloud hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-5">{children}</div>

        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-navy/10 px-6 py-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
