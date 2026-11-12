import type { ReactNode } from "react";
import { cn } from "@/presentation/lib/cn";

export interface AccountActionCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  badge?: ReactNode;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
}

export function AccountActionCard({
  icon,
  title,
  description,
  badge,
  onClick,
  disabled = false,
}: AccountActionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "group relative flex min-h-[140px] w-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-all",
        "shadow-xs hover:border-slate-300 hover:shadow-md",
        "focus-visible:border-brand-500 focus-visible:ring-brand-500/30 focus-visible:ring-2 focus-visible:outline-none",
        disabled && "cursor-not-allowed opacity-60 hover:border-slate-200 hover:shadow-xs",
      )}
    >
      <div className="flex w-full items-start justify-between">
        <div className="text-slate-600 transition-colors group-hover:text-brand-600">
          {icon}
        </div>
        {badge ? <div>{badge}</div> : null}
      </div>

      <div className="mt-4">
        <h3 className="text-base font-semibold text-slate-900 transition-colors group-hover:text-brand-600">
          {title}
        </h3>
        <p className="mt-1 text-xs text-slate-500 line-clamp-2">{description}</p>
      </div>
    </button>
  );
}

