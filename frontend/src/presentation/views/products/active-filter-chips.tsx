"use client";

import type { ProductFilters, ProductListQuery } from "@/domain/entities/product";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

interface FilterChip {
  key: string;
  label: string;
  patch: Partial<ProductFilters>;
}

export function ActiveFilterChips({
  query,
  onRemove,
}: {
  query: ProductListQuery;
  onRemove: (patch: Partial<ProductFilters>) => void;
}) {
  const filters = query.filters ?? {};
  const chips: FilterChip[] = [];

  if (filters.name) {
    chips.push({
      key: "name",
      label: `Busca: ${filters.name}`,
      patch: { name: undefined },
    });
  }

  if (filters.category) {
    chips.push({
      key: "category",
      label: filters.category,
      patch: { category: undefined },
    });
  }

  const minPrice = filters.minPrice;
  const maxPrice = filters.maxPrice;

  if (minPrice !== undefined || maxPrice !== undefined) {
    let label: string;
    if (minPrice !== undefined && maxPrice !== undefined) {
      label = `${currencyFormatter.format(minPrice)} – ${currencyFormatter.format(maxPrice)}`;
    } else if (minPrice !== undefined) {
      label = `A partir de ${currencyFormatter.format(minPrice)}`;
    } else {
      label = `Até ${currencyFormatter.format(maxPrice ?? 0)}`;
    }

    chips.push({
      key: "price",
      label,
      patch: { minPrice: undefined, maxPrice: undefined },
    });
  }

  if (chips.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-slate-500 text-xs font-medium tracking-wide uppercase">
        Filtros ativos
      </span>

      {chips.map((chip) => (
        <span
          key={chip.key}
          className="border-slate-200 text-slate-700 inline-flex items-center gap-1 rounded-full border bg-white py-1 pr-1 pl-3 text-xs"
        >
          {chip.label}
          <button
            type="button"
            onClick={() => onRemove(chip.patch)}
            aria-label={`Remover filtro ${chip.label}`}
            className="text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded-full px-1.5 py-0.5"
          >
            ×
          </button>
        </span>
      ))}
    </div>
  );
}
