import type { BookingStatus } from "@/types/api";

export interface BookingStatusMeta {
  label: string;
  explanation: string;
  tone: "pending" | "confirmed" | "unconfirmed";
}

export const BOOKING_STATUS_META: Record<BookingStatus, BookingStatusMeta> = {
  PENDING_PAYMENT: {
    label: "Pending payment",
    explanation: "Payment has not been confirmed yet.",
    tone: "pending",
  },
  CONFIRMED: {
    label: "Confirmed",
    explanation: "Payment verified and seats confirmed.",
    tone: "confirmed",
  },
  PAID_UNCONFIRMED: {
    label: "Paid, unconfirmed",
    explanation:
      "Payment verified but seats unavailable. Your money will be refunded.",
    tone: "unconfirmed",
  },
};

/** Exact approved message shown for a PAID_UNCONFIRMED booking. */
export const REFUND_NOTICE_TEXT =
  "Ticket is not available anymore. Your money will be refunded in 48 hours.";