import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/presentation/lib/cn";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Textarea({ className, label, error, hint, id, name, ...props }: TextareaProps) {
  const textareaId = id ?? name;

  return (
    <div className="space-y-1.5">
      {label ? (
        <label htmlFor={textareaId} className="block text-sm font-medium text-slate-700">
          {label}
        </label>
      ) : null}

      <textarea
        id={textareaId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error && textareaId ? `${textareaId}-error` : undefined}
        className={cn(
          "border-slate-300 text-slate-900 placeholder:text-slate-400 w-full rounded-lg border bg-white p-3 text-sm",
          "focus-visible:border-brand-500 focus-visible:ring-brand-500/30 focus-visible:ring-2 focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:bg-slate-100",
          error && "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/30",
          className,
        )}
        {...props}
      />

      {hint && !error ? <p className="text-xs text-slate-500">{hint}</p> : null}

      {error ? (
        <p
          id={textareaId ? `${textareaId}-error` : undefined}
          className="text-xs font-medium text-red-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

