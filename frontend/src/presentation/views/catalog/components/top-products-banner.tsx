"use client";

import { useCategories } from "@/presentation/viewmodels/use-categories";

interface TopProductsBannerProps {
  onCategoryQuickFilter: (category: string) => void;
}

export function TopProductsBanner({ onCategoryQuickFilter }: TopProductsBannerProps) {
  const { categories } = useCategories();

  const picks = categories.slice(0, 3);
  if (picks.length === 0) {
    return null;
  }

  const styles = [
    "from-teal-300 to-emerald-500",
    "from-rose-400 to-red-500",
    "from-amber-300 to-orange-500",
  ];

  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xs font-semibold text-slate-800">
        Destaques por categoria
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {picks.map((cat, index) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onCategoryQuickFilter(cat.name)}
            className={`relative flex h-32 cursor-pointer flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-b p-4 text-left text-white shadow-sm transition hover:shadow-md ${styles[index % styles.length]}`}
          >
            <div className="relative z-10">
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/90">
                {cat.name}
              </span>
              <p className="mt-1 text-xs font-extrabold uppercase leading-tight text-white drop-shadow-xs">
                Ver ofertas em {cat.name}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

