import type { ReactNode } from "react";
import { cn } from "@/presentation/lib/cn";

export interface AlertProps {
  tone?: "error" | "info";
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function Alert({ tone = "info", title, children, action, className }: AlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-xl border p-4 text-sm",
        tone === "error"
          ? "border-red-200 bg-red-50 text-red-800"
          : "border-brand-200 bg-brand-50 text-brand-800",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {title ? <p className="font-semibold">{title}</p> : null}
          <div className={cn(title ? "mt-1" : undefined)}>{children}</div>
        </div>
        {action}
      </div>
    </div>
  );
}
