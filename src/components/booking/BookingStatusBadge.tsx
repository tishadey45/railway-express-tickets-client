import { BOOKING_STATUS_META } from "@/features/booking/status";
import { cn } from "@/lib/cn";
import type { BookingStatus } from "@/types/api";

interface BookingStatusBadgeProps {
  status: BookingStatus;
  className?: string;
}

const TONE_CLASSES: Record<string, string> = {
  confirmed: "border-lime/50 bg-lime/20 text-navy",
  pending: "border-amber-300 bg-amber-50 text-amber-800",
  unconfirmed: "border-red-300 bg-red-50 text-red-700",
};

export function BookingStatusBadge({
  status,
  className,
}: BookingStatusBadgeProps) {
  const meta = BOOKING_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-block border px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em]",
        TONE_CLASSES[meta.tone],
        className,
      )}
    >
      {meta.label}
    </span>
  );
}