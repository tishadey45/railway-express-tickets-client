/**
 * Joins class names, ignoring false/null/undefined/empty values.
 * Example: cn("base", isActive && "active", undefined) -> "base active"
 */
export function cn(
  ...values: Array<string | false | null | undefined>
): string {
  return values.filter(Boolean).join(" ");
}