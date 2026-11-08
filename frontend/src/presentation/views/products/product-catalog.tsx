"use client";

import { useState, type FormEvent } from "react";
import type { ProductFilters } from "@/domain/entities/product";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { Sheet } from "@/presentation/components/ui/sheet";
import { getErrorMessage } from "@/presentation/lib/error-message";
import { countActiveFilters } from "@/presentation/lib/product-query";
import { useProductCatalog } from "@/presentation/viewmodels/use-product-catalog";
import { ActiveFilterChips } from "./active-filter-chips";
import { Pagination } from "./pagination";
import { ProductFilterPanel } from "./product-filter-panel";
import { ProductGrid } from "./product-grid";
import { ProductGridSkeleton } from "./product-grid-skeleton";
import { ProductsEmptyState, ProductsErrorState } from "./results-state";
import { SortSelect } from "./sort-select";

export function ProductCatalog() {
  const catalog = useProductCatalog();
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const activeName = catalog.query.filters?.name ?? "";
  const activeFilterCount = countActiveFilters(catalog.query);

  const applyFilters = (filters: ProductFilters) => {
    catalog.setFilters(filters);
    setIsSheetOpen(false);
  };

  const searchByName = (value: string) => {
    const filters: ProductFilters = { ...(catalog.query.filters ?? {}) };
    const trimmed = value.trim();

    if (trimmed) {
      filters.name = trimmed;
    } else {
      delete filters.name;
    }

    catalog.setFilters(filters);
  };

  const removeFilter = (patch: Partial<ProductFilters>) => {
    catalog.setFilters({ ...(catalog.query.filters ?? {}), ...patch });
  };

  const clearFilters = () => {
    catalog.setFilters({});
    setIsSheetOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-slate-900 text-2xl font-semibold tracking-tight">Catálogo</h1>
          <p className="text-slate-500 text-sm">
            {catalog.isLoading
              ? "Carregando produtos…"
              : `${catalog.meta.totalItems} produto(s) encontrado(s)`}
            {catalog.isFetching && !catalog.isLoading ? " · atualizando…" : ""}
          </p>
        </div>

        <SearchForm key={activeName} initialValue={activeName} onSearch={searchByName} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="border-slate-200 sticky top-6 rounded-xl border bg-white p-4">
            <ProductFilterPanel
              idPrefix="sidebar"
              query={catalog.query}
              onApply={applyFilters}
              activeFilterCount={activeFilterCount}
            />
          </div>
        </aside>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="secondary"
              size="sm"
              className="lg:hidden"
              onClick={() => setIsSheetOpen(true)}
            >
              Filtrar{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </Button>

            <div className="ml-auto">
              <SortSelect
                value={catalog.query.sort ?? "-createdAt"}
                onChange={catalog.setSort}
              />
            </div>
          </div>

          <ActiveFilterChips query={catalog.query} onRemove={removeFilter} />

          {catalog.isLoading ? (
            <ProductGridSkeleton />
          ) : catalog.error ? (
            <ProductsErrorState message={getErrorMessage(catalog.error)} onRetry={catalog.retry} />
          ) : catalog.items.length === 0 ? (
            <ProductsEmptyState hasFilters={activeFilterCount > 0} onClear={clearFilters} />
          ) : (
            <ProductGrid products={catalog.items} />
          )}

          <Pagination
            page={catalog.meta.currentPage}
            totalPages={catalog.meta.totalPages}
            onChange={catalog.setPage}
            disabled={catalog.isFetching}
          />
        </section>
      </div>

      <Sheet open={isSheetOpen} onClose={() => setIsSheetOpen(false)} title="Filtros">
        <ProductFilterPanel
          idPrefix="sheet"
          query={catalog.query}
          onApply={applyFilters}
          activeFilterCount={activeFilterCount}
        />
      </Sheet>
    </div>
  );
}

function SearchForm({
  initialValue,
  onSearch,
}: {
  initialValue: string;
  onSearch: (value: string) => void;
}) {
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value);
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="flex w-full items-center gap-2 sm:max-w-md"
    >
      <div className="flex-1">
        <Input
          aria-label="Buscar produtos por nome"
          name="search"
          type="search"
          placeholder="Buscar produtos..."
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </div>
      <Button type="submit" variant="secondary">
        Buscar
      </Button>
    </form>
  );
}
