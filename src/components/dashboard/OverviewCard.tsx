import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

interface OverviewCardProps {
  title: string;
  description: string;
  status?: string;
  icon?: ReactNode;
  className?: string;
}

/**
 * Informational dashboard card. It is intentionally NOT clickable — only add
 * navigation when the destination actually exists.
 */
export function OverviewCard({
  title,
  description,
  status,
  icon,
  className,
}: OverviewCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col border border-navy/10 bg-white p-5",
        className,
      )}
    >
      {icon ? (
        <span className="grid size-10 place-items-center bg-navy text-white">
          {icon}
        </span>
      ) : null}

      <h2 className="mt-5 font-heading text-lg font-semibold text-navy">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-navy/65">{description}</p>

      {status ? (
        <span className="mt-4 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-blue">
          {status}
        </span>
      ) : null}
    </div>
  );
}