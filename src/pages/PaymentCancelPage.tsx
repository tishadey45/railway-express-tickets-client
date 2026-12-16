import { Ban } from "lucide-react";

import { PaymentResultCard } from "@/components/booking/PaymentResultCard";

/** Shown when the user cancels checkout at the gateway. */
export function PaymentCancelPage() {
  return (
    <PaymentResultCard
      tone="cancel"
      icon={<Ban className="size-5" aria-hidden="true" />}
      title="Payment cancelled"
    >
      <p>
        You cancelled the payment. Your booking is still waiting for payment, so
        you can try again whenever you are ready.
      </p>
      <p>
        Open <strong>My Bookings</strong> to retry the payment for this booking.
      </p>
    </PaymentResultCard>
  );
}


