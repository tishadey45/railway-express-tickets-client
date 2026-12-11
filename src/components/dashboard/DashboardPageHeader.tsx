import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

interface DashboardPageHeaderProps {
  kicker?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

/**
 * Shared page header for Admin, Operator, and Passenger dashboard pages.
 */
export function DashboardPageHeader({
  kicker,
  title,
  description,
  actions,
  className,
}: DashboardPageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-4",
        className,
      )}
    >
      <div className="max-w-2xl">
        {kicker ? (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-navy/70">
            {kicker}
          </p>
        ) : null}
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.035em] text-navy md:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 text-sm leading-6 text-navy/65">{description}</p>
        ) : null}
      </div>

      {actions ? <div className="shrink-0">{actions}</div> : null}
    </div>
  );
}