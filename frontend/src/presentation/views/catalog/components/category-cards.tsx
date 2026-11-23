"use client";

import { useCategories } from "@/presentation/viewmodels/use-categories";

interface CategoryCardsProps {
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
}

const PALETTE = [
  "bg-[#2979FF]",
  "bg-[#E91E63]",
  "bg-[#00C853]",
  "bg-[#FF9800]",
  "bg-[#7C4DFF]",
  "bg-[#00B8D4]",
];

function iconFor(slug: string) {
  switch (slug) {
    case "eletronicos":
      return (
        <svg className="size-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      );
    case "livros":
      return (
        <svg className="size-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      );
    case "casa-e-cozinha":
      return (
        <svg className="size-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      );
    case "moda":
      return (
        <svg className="size-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      );
    case "esporte-e-lazer":
      return (
        <svg className="size-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    default:
      return (
        <svg className="size-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h10" />
        </svg>
      );
  }
}

export function CategoryCards({ selectedCategory, onSelectCategory }: CategoryCardsProps) {
  const { categories, isLoading, isError } = useCategories();

  if (isLoading) {
    return (
      <section className="mb-8">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      </section>
    );
  }

  if (isError || categories.length === 0) {
    return null;
  }

  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xs font-semibold text-slate-800">Categorias</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 sm:gap-4">
        {categories.map((cat, index) => {
          const isSelected =
            selectedCategory?.toLowerCase() === cat.name.toLowerCase();

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(isSelected ? null : cat.name)}
              className={`flex flex-col items-center justify-center rounded-2xl py-4 transition-all duration-200 active:scale-95 ${
                PALETTE[index % PALETTE.length]
              } ${
                isSelected
                  ? "scale-105 shadow-lg ring-4 ring-slate-900"
                  : "shadow-sm hover:opacity-90"
              }`}
            >
              <div className="mb-1">{iconFor(cat.slug)}</div>
              <span className="px-2 text-center text-xs font-semibold tracking-wide text-white">
                {cat.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

