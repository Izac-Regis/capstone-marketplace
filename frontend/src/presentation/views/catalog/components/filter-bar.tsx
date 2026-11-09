"use client";

interface FilterBarProps {
  sort: string;
  onSortChange: (sort: string) => void;
  onOpenFilter: () => void;
  activeFiltersCount: number;
}

const SORT_OPTIONS = [
  { value: "-createdAt", label: "Popularity" },
  { value: "price", label: "Menor Preço" },
  { value: "-price", label: "Maior Preço" },
  { value: "name", label: "Nome (A-Z)" },
];

export function FilterBar({
  sort,
  onSortChange,
  onOpenFilter,
  activeFiltersCount,
}: FilterBarProps) {
  return (
    <div className="flex items-center justify-between border-y border-slate-200 bg-white px-4 py-3 shadow-xs">
      {/* Sort By Dropdown */}
      <div className="flex items-center gap-2">
        <label htmlFor="sort-select" className="text-xs font-semibold text-slate-700">
          Sort By:
        </label>
        <select
          id="sort-select"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          className="cursor-pointer bg-transparent text-xs font-semibold text-blue-600 outline-none hover:text-blue-800"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} className="text-slate-900">
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Filter Button */}
      <button
        type="button"
        onClick={onOpenFilter}
        className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
      >
        <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
          />
        </svg>
        <span>Filter</span>
        {activeFiltersCount > 0 && (
          <span className="flex size-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
            {activeFiltersCount}
          </span>
        )}
      </button>
    </div>
  );
}

