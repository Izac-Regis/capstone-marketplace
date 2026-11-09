"use client";

interface CategoryCardsProps {
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
}

const CATEGORIES = [
  {
    id: "gym",
    label: "gym",
    bgColor: "bg-[#FF4081]",
    icon: (
      <svg className="size-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h2m12 0h2M3 12h3m12 0h3M4 16h2m12 0h2M6 6h12v12H6z" />
      </svg>
    ),
  },
  {
    id: "Beauty",
    label: "Beauty",
    bgColor: "bg-[#E91E63]",
    icon: (
      <svg className="size-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
      </svg>
    ),
  },
  {
    id: "Gadgets",
    label: "Gadgets",
    bgColor: "bg-[#FFA000]",
    icon: (
      <svg className="size-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: "Games",
    label: "Games",
    bgColor: "bg-[#00E676]",
    icon: (
      <svg className="size-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 10a2 2 0 012 2v4a2 2 0 01-2 2h-1l-2-2H8l-2 2H5a2 2 0 01-2-2v-4a2 2 0 012-2h14z" />
      </svg>
    ),
  },
  {
    id: "Dine",
    label: "Dine",
    bgColor: "bg-[#FF5252]",
    icon: (
      <svg className="size-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
      </svg>
    ),
  },
  {
    id: "Sports",
    label: "Sports",
    bgColor: "bg-[#2979FF]",
    icon: (
      <svg className="size-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
];

export function CategoryCards({ selectedCategory, onSelectCategory }: CategoryCardsProps) {
  return (
    <section className="mb-8">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory?.toLowerCase() === cat.id.toLowerCase();

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(isSelected ? null : cat.id)}
              className={`flex flex-col items-center justify-center rounded-2xl py-4 transition-all duration-200 active:scale-95 ${
                cat.bgColor
              } ${
                isSelected
                  ? "ring-4 ring-slate-900 shadow-lg scale-105"
                  : "hover:opacity-90 shadow-sm"
              }`}
            >
              <div className="mb-1">{cat.icon}</div>
              <span className="text-xs font-semibold capitalize text-white tracking-wide">
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

