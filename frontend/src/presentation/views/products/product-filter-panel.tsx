"use client";

import type { ProductFilters, ProductListQuery } from "@/domain/entities/product";
import { Button } from "@/presentation/components/ui/button";
import { useProductCategories } from "@/presentation/viewmodels/use-product-categories";
import { useProductFilters } from "@/presentation/viewmodels/use-product-filters";
import { CategoryFilter } from "./category-filter";
import { PriceRangeFilter } from "./price-range-filter";

export interface ProductFilterPanelProps {
  query: ProductListQuery;
  onApply: (filters: ProductFilters) => void;
  activeFilterCount?: number;
  idPrefix?: string;
}

export function ProductFilterPanel(props: ProductFilterPanelProps) {
  const category = props.query.filters?.category ?? "";
  const minPrice = props.query.filters?.minPrice ?? "";
  const maxPrice = props.query.filters?.maxPrice ?? "";
  const filterKey = `${category}|${minPrice}|${maxPrice}`;

  return <ProductFilterPanelContent key={filterKey} {...props} />;
}

function ProductFilterPanelContent({
  query,
  onApply,
  activeFilterCount,
  idPrefix = "filters",
}: ProductFilterPanelProps) {
  const { categories, isLoading } = useProductCategories();
  const { draft, errors, isValid, isDirty, activeCount, setField, applyDraft, reset } =
    useProductFilters(query, onApply);

  const totalActive = activeFilterCount ?? activeCount;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-slate-900 text-base font-semibold">Filtros</h2>
          <p className="text-slate-500 text-xs">{totalActive} ativo(s)</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={reset}
          disabled={totalActive === 0 && !isDirty}
        >
          Limpar
        </Button>
      </div>

      <CategoryFilter
        idPrefix={idPrefix}
        categories={categories}
        isLoading={isLoading}
        value={draft.category}
        onChange={(value) => setField("category", value)}
      />

      <PriceRangeFilter
        idPrefix={idPrefix}
        draft={draft}
        errors={errors}
        onChange={(field, value) => setField(field, value)}
      />

      <Button className="w-full" onClick={applyDraft} disabled={!isValid || !isDirty}>
        Aplicar filtros
      </Button>
    </div>
  );
}
