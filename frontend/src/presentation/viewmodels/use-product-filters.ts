"use client";

import { useCallback, useState } from "react";

export interface FilterState {
  search: string;
  category: string | null;
  minPrice: number | null;
  maxPrice: number | null;
  sort: string;
  page: number;
  pageSize: number;
}

const DEFAULT_SORT = "-createdAt";
const DEFAULT_PAGE_SIZE = 12;

export function useProductFilters() {
  const [search, setSearchState] = useState<string>("");
  const [category, setCategoryState] = useState<string | null>(null);
  const [minPrice, setMinPriceState] = useState<number | null>(null);
  const [maxPrice, setMaxPriceState] = useState<number | null>(null);
  const [sort, setSortState] = useState<string>(DEFAULT_SORT);
  const [page, setPageState] = useState<number>(1);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState<boolean>(false);

  const setSearch = useCallback((term: string) => {
    setSearchState(term);
    setPageState(1);
  }, []);

  const setCategory = useCallback((cat: string | null) => {
    setCategoryState((prev) => (prev === cat ? null : cat));
    setPageState(1);
  }, []);

  const setPriceRange = useCallback((min: number | null, max: number | null) => {
    setMinPriceState(min);
    setMaxPriceState(max);
    setPageState(1);
  }, []);

  const setSort = useCallback((newSort: string) => {
    setSortState(newSort);
    setPageState(1);
  }, []);

  const setPage = useCallback((newPage: number) => {
    setPageState(newPage);
  }, []);

  const resetFilters = useCallback(() => {
    setSearchState("");
    setCategoryState(null);
    setMinPriceState(null);
    setMaxPriceState(null);
    setSortState(DEFAULT_SORT);
    setPageState(1);
  }, []);

  const openFilterModal = useCallback(() => setIsFilterModalOpen(true), []);
  const closeFilterModal = useCallback(() => setIsFilterModalOpen(false), []);
  const toggleFilterModal = useCallback(
    () => setIsFilterModalOpen((prev) => !prev),
    [],
  );

  const isAnyFilterActive = Boolean(
    search.trim() ||
      category !== null ||
      minPrice !== null ||
      maxPrice !== null ||
      sort !== DEFAULT_SORT,
  );

  return {
    search,
    category,
    minPrice,
    maxPrice,
    sort,
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    isFilterModalOpen,
    isAnyFilterActive,
    setSearch,
    setCategory,
    setPriceRange,
    setSort,
    setPage,
    resetFilters,
    openFilterModal,
    closeFilterModal,
    toggleFilterModal,
  };
}

