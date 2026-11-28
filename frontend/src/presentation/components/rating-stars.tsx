"use client";

export interface RatingStarsProps {
  value: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<RatingStarsProps["size"]>, string> = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-lg",
};

export function formatRatingValue(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, Math.min(5, value)) : 0;
  const rounded = Math.round(safe * 10) / 10;
  return String(rounded).replace(".", ",");
}

export function RatingStars({ value, size = "md", showValue = false }: RatingStarsProps) {
  const safe = Number.isFinite(value) ? Math.max(0, Math.min(5, value)) : 0;

  return (
    <span
      role="img"
      aria-label={`Nota ${formatRatingValue(safe)} de 5`}
      data-rating={safe.toFixed(1)}
      className="inline-flex items-center gap-1"
    >
      <span className={`inline-flex leading-none ${SIZE_CLASSES[size]}`} aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => {
          const fill = Math.round(Math.max(0, Math.min(1, safe - index)) * 100);
          return (
            <span key={index} className="relative inline-block leading-none">
              <span className="text-slate-300">☆</span>
              <span
                className="absolute inset-y-0 left-0 overflow-hidden text-amber-500"
                style={{ width: `${fill}%` }}
              >
                ★
              </span>
            </span>
          );
        })}
      </span>
      {showValue ? (
        <span className="text-xs font-semibold text-slate-700">{formatRatingValue(safe)}</span>
      ) : null}
    </span>
  );
}
