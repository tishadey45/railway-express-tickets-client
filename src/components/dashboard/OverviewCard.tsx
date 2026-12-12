import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/cn";

interface OverviewCardProps {
  title: string;
  description: string;
  status?: string;
  icon?: ReactNode;
  /** When set, the card links to an existing route (reference-style). */
  to?: string;
  className?: string;
}

/**
 * Dashboard overview card. When `to` is provided it renders as a link (with the
 * reference hover + arrow); otherwise it is an informational, non-clickable card.
 */
export function OverviewCard({
  title,
  description,
  status,
  icon,
  to,
  className,
}: OverviewCardProps) {
  const content = (
    <>
      {icon || to ? (
        <div className="flex items-center justify-between">
          {icon ? (
            <span className="grid size-10 place-items-center bg-navy text-white">
              {icon}
            </span>
          ) : (
            <span />
          )}
          {to ? (
            <ArrowUpRight
              className="size-4 text-navy/45 transition-colors group-hover:text-navy/70"
              aria-hidden="true"
            />
          ) : null}
        </div>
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
    </>
  );

  const base = "flex flex-col border border-navy/10 bg-white p-5";

  if (to) {
    return (
      <Link
        to={to}
        className={cn(
          base,
          "group transition-colors hover:border-navy/25 hover:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue",
          className,
        )}
      >
        {content}
      </Link>
    );
  }

  return <div className={cn(base, className)}>{content}</div>;
}
