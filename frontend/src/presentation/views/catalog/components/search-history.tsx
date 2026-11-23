"use client";

import { useState } from "react";

interface SearchHistoryProps {
  onSelectTerm: (term: string) => void;
}

const DEFAULT_TERMS = ["Fone", "Notebook", "Livro", "Tênis", "Cafeteira"];

export function SearchHistory({ onSelectTerm }: SearchHistoryProps) {
  const [terms, setTerms] = useState<string[]>(DEFAULT_TERMS);

  if (terms.length === 0) return null;

  return (
    <section className="mb-6">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-semibold text-slate-700">Histórico de busca</h2>
        <button
          type="button"
          onClick={() => setTerms([])}
          className="text-xs font-medium text-blue-600 hover:text-blue-800"
        >
          Limpar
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

