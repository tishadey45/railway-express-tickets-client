import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/cn";

type PaymentResultTone = "success" | "failure" | "cancel";

interface PaymentResultCardProps {
  tone: PaymentResultTone;
  icon: ReactNode;
  title: string;
  children: ReactNode;
}

const TONE_ICON_BG: Record<PaymentResultTone, string> = {
  success: "bg-lime/20 text-navy",
  failure: "bg-red-50 text-red-700",
  cancel: "bg-amber-50 text-amber-700",
};

/**
 * Shared presentational card for the public payment result pages. These pages
 * are informational only — the authoritative booking status lives in
 * "My Bookings" and is decided server-side, never from URL parameters.
 */
export function PaymentResultCard({
  tone,
  icon,
  title,
  children,
}: PaymentResultCardProps) {
  return (
    <section className="min-h-[calc(100vh-4.5rem)] bg-cream text-navy">
      <div className="mx-auto max-w-2xl px-5 py-14 md:px-8">
        <div className="rounded-lg border border-navy/15 bg-white p-6 shadow-sm md:p-8">
          <span
            className={cn(
              "grid size-11 place-items-center rounded-md",
              TONE_ICON_BG[tone],
            )}
          >
            {icon}
          </span>

          <h1 className="mt-5 font-heading text-2xl font-semibold tracking-[-0.03em] text-navy">
            {title}
          </h1>

          <div className="mt-2 space-y-3 text-sm leading-6 text-navy/70">
            {children}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/dashboard/passenger/bookings"
              className="inline-flex h-10 items-center rounded-md border border-blue bg-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-blue/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              Go to My Bookings
            </Link>
            <Link
              to="/"
              className="inline-flex h-10 items-center rounded-md border border-navy/20 bg-white px-5 text-sm font-semibold text-navy transition-colors hover:bg-cloud focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
