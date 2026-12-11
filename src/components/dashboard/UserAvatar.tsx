import { cn } from "@/lib/cn";

interface UserAvatarProps {
  name?: string | null;
  className?: string;
}

/** Builds up to two uppercase initials from a display name. */
function getInitials(name?: string | null): string {
  const trimmed = (name ?? "").trim();
  if (!trimmed) {
    return "?";
  }

  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  const first = parts[0][0] ?? "";
  const last = parts[parts.length - 1][0] ?? "";
  return `${first}${last}`.toUpperCase();
}

/** Circular initials avatar used in the dashboard profile area. */
export function UserAvatar({ name, className }: UserAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full bg-white/10 font-heading text-sm font-semibold text-white",
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}