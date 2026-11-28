"use client";

interface StarRatingInputProps {
  value: number | null;
  onChange: (value: number | null) => void;
  clearable?: boolean;
  label?: string;
}

export function StarRatingInput({
  value,
  onChange,
  clearable = false,
  label = "Selecionar nota de 1 a 5 estrelas",
}: StarRatingInputProps) {
  return (
    <div className="flex items-center gap-1" role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((star) => {
        const active = (value ?? 0) >= star;
        return (
          <button
            key={star}
            type="button"
            aria-label={`Nota ${star} estrelas`}
            aria-pressed={active}
            onClick={() => onChange(clearable && value === star ? null : star)}
            className={`text-xl leading-none transition hover:scale-110 ${
              active ? "text-amber-500" : "text-slate-300"
            }`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
