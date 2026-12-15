import { XCircle } from "lucide-react";

import { PaymentResultCard } from "@/components/booking/PaymentResultCard";

/** Shown when a payment could not be completed or verified. */
export function PaymentFailurePage() {
  return (
    <PaymentResultCard
      tone="failure"
      icon={<XCircle className="size-5" aria-hidden="true" />}
      title="Payment not completed"
    >
      <p>
        Your payment was not completed, so no seat was booked. No confirmed
        charge should remain.
      </p>
      <p>
        Your booking is still waiting for payment. You can try again from{" "}
        <strong>My Bookings</strong>.
      </p>
    </PaymentResultCard>
  );
}
