"use client";

import { useState } from "react";

interface SearchHistoryProps {
  onSelectTerm: (term: string) => void;
}

const DEFAULT_TERMS = [
  "Nike React Flykit",
  "Bose Headphones",
  "Galaxy A9",
  "Razer Mice",
  "iPhone XR",
];

export function SearchHistory({ onSelectTerm }: SearchHistoryProps) {
  const [terms, setTerms] = useState<string[]>(DEFAULT_TERMS);

  if (terms.length === 0) return null;

  return (
    <section className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xs font-semibold text-slate-700">Search History</h2>
        <button
          type="button"
          onClick={() => setTerms([])}
          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
        >
          Clear
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {terms.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => onSelectTerm(term)}
            className="rounded-full border border-blue-300 bg-white px-3.5 py-1 text-xs font-medium text-blue-600 transition hover:bg-blue-50 active:scale-95"
          >
            {term}
          </button>
        ))}
      </div>
    </section>
  );
}

