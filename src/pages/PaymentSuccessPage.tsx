import { CheckCircle2 } from "lucide-react";

import { PaymentResultCard } from "@/components/booking/PaymentResultCard";

/**
 * Shown after SSLCommerz redirects the browser back on a successful payment.
 * The page intentionally does not claim the booking is confirmed — the final
 * status is decided server-side and must be checked in My Bookings.
 */
export function PaymentSuccessPage() {
  return (
    <PaymentResultCard
      tone="success"
      icon={<CheckCircle2 className="size-5" aria-hidden="true" />}
      title="Payment received"
    >
      <p>
        Thank you. Your payment was completed and our server is finalizing your
        booking.
      </p>
      <p>
        Please open <strong>My Bookings</strong> to see the final status. If a
        seat was no longer available, your payment will be refunded within 48
        hours.
      </p>
    </PaymentResultCard>
  );
}
