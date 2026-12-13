import { forwardRef, useId, useState } from "react";
import type { InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

/**
 * Reusable labelled input. When `type="password"` it shows a show/hide toggle.
 * It forwards its ref so it works with React Hook Form's `register(...)`.
 */
export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  function FormField(
    { label, error, hint, id, type = "text", className, ...rest },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const errorId = `${fieldId}-error`;
    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === "password";
    const resolvedType = isPassword && showPassword ? "text" : type;

    return (
      <div className={className}>
        <label
          htmlFor={fieldId}
          className="mb-1.5 block text-sm font-medium text-navy/80"
        >
          {label}
        </label>

        <div className="relative">
          <input
            ref={ref}
            id={fieldId}
            type={resolvedType}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="w-full rounded-md border border-navy/15 bg-white px-3.5 py-2.5 text-sm text-navy shadow-sm outline-none transition-colors placeholder:text-navy/40 hover:border-navy/30 focus:border-blue focus:ring-2 focus:ring-blue/30 disabled:cursor-not-allowed disabled:border-navy/10 disabled:bg-cloud disabled:text-navy/70"
            {...rest}
          />

          {isPassword ? (
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-navy/50 transition-colors hover:bg-cloud hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          ) : null}
        </div>

        {error ? (
          <p id={errorId} className="mt-1.5 text-xs font-medium text-red-600">
            {error}
          </p>
        ) : hint ? (
          <p className="mt-1.5 text-xs text-navy/50">{hint}</p>
        ) : null}
      </div>
    );
  },
);