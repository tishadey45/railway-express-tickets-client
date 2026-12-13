import { useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  AlertCircle,
  Eye,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  TrainFront,
} from "lucide-react";

import { getApiErrorMessage } from "@/api/client";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { TrainEditModal } from "@/components/dashboard/TrainEditModal";
import { TrainViewModal } from "@/components/dashboard/TrainViewModal";
import { deleteTrain } from "@/features/trains/api";
import { cn } from "@/lib/cn";
import { formatBdt } from "@/lib/format";
import type { Train } from "@/types/api";

interface TrainListProps {
  trains: Train[];
  isLoading: boolean;
  isRefetching: boolean;
  error: string | null;
  onRefresh: () => void;
}

const ACTION_BUTTON =
  "inline-flex h-8 items-center gap-1.5 rounded-md border border-navy/20 bg-white px-2.5 text-xs font-medium text-navy/80 transition-colors hover:bg-cloud focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue";

/**
 * Presentational train table plus View/Edit/Delete dialogs. Data loading lives
 * in `TrainListPage`; this component only renders state, fires `onRefresh`, and
 * runs the delete mutation.
 */
export function TrainList({
  trains,
  isLoading,
  isRefetching,
  error,
  onRefresh,
}: TrainListProps) {
  const queryClient = useQueryClient();
  const busy = isLoading || isRefetching;

  const [viewing, setViewing] = useState<Train | null>(null);
  const [editing, setEditing] = useState<Train | null>(null);
  const [deleting, setDeleting] = useState<Train | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await deleteTrain(deleting._id);
      toast.success("Train deleted.");
      await queryClient.invalidateQueries({ queryKey: ["trains"] });
      setDeleting(null);
    } catch (err) {
      toast.error(
        getApiErrorMessage(
          err,
          "The train could not be deleted. Please try again.",
        ),
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-navy/65">
          {trains.length} train{trains.length === 1 ? "" : "s"} in the system
        </p>
        <button
          type="button"
          onClick={onRefresh}
          disabled={busy}
          aria-busy={isRefetching}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-navy/20 bg-white px-3 text-sm font-medium text-navy transition-colors hover:bg-cloud focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={cn("size-4", busy && "animate-spin")}
            aria-hidden="true"
          />
          {isRefetching ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            <p>{error}</p>
            <button
              type="button"
              onClick={onRefresh}
              className="mt-2 font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              Try again
            </button>
          </div>
        </div>
      ) : null}

      {isLoading ? (
        <div className="mt-4 rounded-lg border border-navy/10 bg-white px-6 py-14 text-center text-sm text-navy/60">
          Loading trains…
        </div>
      ) : trains.length === 0 ? (
        error ? null : (
          <div className="mt-4 flex flex-col items-center justify-center rounded-lg border border-dashed border-navy/25 bg-white px-6 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-md bg-cream text-navy">
              <TrainFront className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-heading text-xl font-semibold text-navy">
              No trains yet.
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-navy/65">
              Create the first train and it will appear here with its route,
              schedule, and fare.
            </p>
            <Link
              to="/dashboard/trains/new"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-md border border-navy bg-navy px-4 text-sm font-medium text-white transition-colors hover:bg-navy/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              <Plus className="size-4" aria-hidden="true" />
              New train
            </Link>
          </div>
        )
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border border-navy/10 bg-white">
          <table className="w-full min-w-[880px] border-collapse text-sm">
            <thead className="bg-cloud/70">
              <tr className="border-b border-navy/10">
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-navy/70">
                  Train
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-navy/70">
                  Route
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-navy/70">
                  Schedule
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-navy/70">
                  Fare
                </th>
                <th className="h-11 px-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-navy/70">
                  Seats left
                </th>
                <th className="h-11 px-4 text-right text-xs font-semibold uppercase tracking-[0.12em] text-navy/70">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10">
              {trains.map((train) => {
                const seatsLeft = Math.max(
                  0,
                  train.capacity - train.confirmedCount,
                );

                return (
                  <tr key={train._id} className="hover:bg-cream/60">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-navy">{train.name}</p>
                      <span className="mt-1 inline-block rounded border border-navy/20 bg-white px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-navy/70">
                        {train.number}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-navy/80">
                      {train.origin} → {train.destination}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-navy">
                        {train.departureTime} – {train.arrivalTime}
                      </p>
                      <p className="text-xs text-navy/65">{train.timezone}</p>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-navy">
                      {formatBdt(train.fare.amountMinor)}
                    </td>
                    <td className="px-4 py-3.5 text-navy/80">
                      {seatsLeft} of {train.capacity}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setViewing(train)}
                          aria-label={`View ${train.name}`}
                          className={ACTION_BUTTON}
                        >
                          <Eye className="size-4" aria-hidden="true" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(train)}
                          aria-label={`Update ${train.name}`}
                          className={ACTION_BUTTON}
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                          Update
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(train)}
                          aria-label={`Delete ${train.name}`}
                          className={cn(
                            ACTION_BUTTON,
                            "border-red-200 text-red-700 hover:bg-red-50",
                          )}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {viewing ? (
        <TrainViewModal
          train={viewing}
          onClose={() => setViewing(null)}
          onEdit={() => {
            setEditing(viewing);
            setViewing(null);
          }}
        />
      ) : null}

      {editing ? (
        <TrainEditModal train={editing} onClose={() => setEditing(null)} />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete train"
          message={
            <>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-navy">{deleting.name}</span>?
              This action cannot be undone.
            </>
          }
          confirmLabel="Delete train"
          pendingLabel="Deleting..."
          pending={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      ) : null}
    </div>
  );
}
