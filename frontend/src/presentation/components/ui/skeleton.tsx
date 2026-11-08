import { cn } from "@/presentation/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("bg-slate-200 animate-pulse rounded-md", className)} />;
}
