"use client";

import { useProductFilters } from "@/presentation/viewmodels/use-product-filters";
import { useProductCatalog } from "@/presentation/viewmodels/use-product-catalog";
import { CatalogHeader } from "./components/catalog-header";
import { SearchHistory } from "./components/search-history";
import { CategoryCards } from "./components/category-cards";
import { TopProductsBanner } from "./components/top-products-banner";
import { FilterBar } from "./components/filter-bar";
import { FilterModal } from "./components/filter-modal";
import { ProductCard } from "./components/product-card";

export function CatalogView() {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    minRating,
    sort,
    page,
    pageSize,
    isFilterModalOpen,
    isAnyFilterActive,
    setSearch,
    setCategory,
    setPriceRange,
    setMinRating,
    setSort,
    setPage,
    resetFilters,
    openFilterModal,
    closeFilterModal,
  } = useProductFilters();

  const {
    products,
    currentPage,
    totalPages,
    totalElements,
    isLoading,
    isError,
    refetch,
  } = useProductCatalog({
    search,
    category,
    minPrice,
    maxPrice,
    minRating,
    sort,
    page,
    pageSize,
  });

  const activeFiltersCount =
    (category ? 1 : 0) +
    (minPrice !== null || maxPrice !== null ? 1 : 0) +
    (minRating !== null ? 1 : 0) +
    (search ? 1 : 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <CatalogHeader
        search={search}
        onSearchChange={setSearch}
        onOpenFilter={openFilterModal}
      />

      <FilterBar
        sort={sort}
        onSortChange={setSort}
        onOpenFilter={openFilterModal}
        activeFiltersCount={activeFiltersCount}
      />

      <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <SearchHistory onSelectTerm={setSearch} />

        <CategoryCards
          selectedCategory={category}
          onSelectCategory={setCategory}
        />

        <TopProductsBanner onCategoryQuickFilter={setCategory} />

        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Ofertas em destaque</h2>
            {isAnyFilterActive && (
              <p className="text-xs text-slate-500">
                Mostrando {totalElements} resultado(s) com filtros ativos
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            {isAnyFilterActive && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800"
              >
                Limpar filtros
              </button>
            )}
            <button
              type="button"
              onClick={resetFilters}
              className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
            >
              Ver tudo
            </button>
          </div>
        </div>

        {isLoading && (
          <div
            data-testid="loading-skeleton"
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-2xl bg-white p-3 shadow-xs"
              >
                <div className="mb-3 h-40 rounded-xl bg-slate-200" />
                <div className="mb-2 h-3.5 w-3/4 rounded bg-slate-200" />
                <div className="h-3.5 w-1/2 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && isError && (
          <div
            data-testid="error-state"
            className="my-10 flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-8 text-center"
          >
            <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <svg className="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-sm font-bold text-red-900">
              Erro ao carregar produtos
            </h3>
            <p className="mt-1 text-xs text-red-700">
              Não foi possível buscar os produtos com os filtros atuais. Verifique os filtros aplicados e tente novamente.
            </p>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => refetch()}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
              >
                Tentar novamente
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
              >
                Limpar filtros
              </button>
            </div>
          </div>
        )}

        {!isLoading && !isError && products.length === 0 && (
          <div
            data-testid="empty-state"
            className="my-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center"
          >
            <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <svg className="size-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Nenhum produto encontrado
            </h3>
            <p className="mt-1.5 max-w-sm text-xs text-slate-500">
              Não encontramos produtos que correspondam aos filtros selecionados.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-full bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Redefinir filtros
            </button>
          </div>
        )}

        {!isLoading && !isError && products.length > 0 && (
          <>
            <div
              data-testid="products-grid"
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
            >
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage(currentPage - 1)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
                >
                  Anterior
                </button>
                <span className="text-xs text-slate-600">
                  Página {currentPage} de {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage(currentPage + 1)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
                >
                  Próxima
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {isFilterModalOpen && (
        <FilterModal
          onClose={closeFilterModal}
          selectedCategory={category}
          onCategoryChange={setCategory}
          minPrice={minPrice}
          maxPrice={maxPrice}
          onPriceChange={setPriceRange}
          minRating={minRating}
          onRatingChange={setMinRating}
          onReset={resetFilters}
        />
      )}
    </div>
  );
}

