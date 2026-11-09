"use client";

interface TopProductsBannerProps {
  onCategoryQuickFilter: (category: string) => void;
}

export function TopProductsBanner({ onCategoryQuickFilter }: TopProductsBannerProps) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xs font-semibold text-slate-800">
        Top Products in March / Top Produtos!
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Card 1 - Verde */}
        <div
          onClick={() => onCategoryQuickFilter("Fashion")}
          className="relative flex h-36 cursor-pointer flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-b from-teal-300 to-emerald-400 p-4 text-white shadow-sm transition hover:shadow-md"
        >
          <div className="relative z-10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-950/80">
              Men&apos;s Fashion
            </span>
            <p className="text-xs font-extrabold uppercase leading-tight text-white drop-shadow-xs">
              Find Popular Deals as Low as $20.00
            </p>
          </div>
        </div>

        {/* Card 2 - Vermelho com destaque */}
        <div
          onClick={() => onCategoryQuickFilter("Sports")}
          className="relative flex h-36 cursor-pointer flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-b from-rose-400 to-red-500 p-4 text-white shadow-sm transition hover:shadow-md"
        >
          <div className="relative z-10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-red-950/80">
              Men&apos;s Fashion
            </span>
            <p className="text-xs font-extrabold uppercase leading-tight text-white drop-shadow-xs">
              Find Popular Deals as Low as $20.00
            </p>
          </div>
        </div>

        {/* Card 3 - Verde/Turquesa */}
        <div
          onClick={() => onCategoryQuickFilter("Fashion")}
          className="relative flex h-36 cursor-pointer flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-b from-emerald-300 to-teal-400 p-4 text-white shadow-sm transition hover:shadow-md"
        >
          <div className="relative z-10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-950/80">
              Men&apos;s Fashion
            </span>
            <p className="text-xs font-extrabold uppercase leading-tight text-white drop-shadow-xs">
              Find Popular Deals as Low as $20.00
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

