"use client";

import { useCallback, useState } from "react";
import type { ProductFilters, ProductListQuery } from "@/domain/entities/product";

export interface ProductFilterDraft {
  category: string;
  minPrice: string;
  maxPrice: string;
}

export interface ProductFilterErrors {
  minPrice?: string;
  maxPrice?: string;
}

export function useProductFilters(
  query: ProductListQuery,
  onApply: (filters: ProductFilters) => void,
) {
  const activeCategory = query.filters?.category;
  const activeMinPrice = query.filters?.minPrice;
  const activeMaxPrice = query.filters?.maxPrice;

  const [draft, setDraft] = useState<ProductFilterDraft>(() =>
    toProductFilterDraft({
      category: activeCategory,
      minPrice: activeMinPrice,
      maxPrice: activeMaxPrice,
    }),
  );

  const errors = validateProductFilterDraft(draft);
  const isValid = Object.keys(errors).length === 0;

  const activeDraft = toProductFilterDraft({
    category: activeCategory,
    minPrice: activeMinPrice,
    maxPrice: activeMaxPrice,
  });
  const isDirty =
    draft.category !== activeDraft.category ||
    draft.minPrice !== activeDraft.minPrice ||
    draft.maxPrice !== activeDraft.maxPrice;

  const setField = useCallback(
    <K extends keyof ProductFilterDraft>(field: K, value: ProductFilterDraft[K]) => {
      setDraft((current) => ({ ...current, [field]: value }));
    },
    [],
  );

  const applyDraft = useCallback(() => {
    if (!isValid) {
      return;
    }
    onApply(mergeProductFilters(draft, query.filters));
  }, [draft, isValid, onApply, query.filters]);

  const reset = useCallback(() => {
    setDraft(toProductFilterDraft());
    onApply({});
  }, [onApply]);

  const activeCount = [activeCategory, activeMinPrice, activeMaxPrice].filter(
    (value) => value !== undefined && value !== "",
  ).length;

  return {
    draft,
    errors,
    isValid,
    isDirty,
    activeCount,
    setField,
    applyDraft,
    reset,
  };
}

export function toProductFilterDraft(filters: ProductFilters = {}): ProductFilterDraft {
  return {
    category: filters.category ?? "",
    minPrice: filters.minPrice !== undefined ? String(filters.minPrice) : "",
    maxPrice: filters.maxPrice !== undefined ? String(filters.maxPrice) : "",
  };
}

export function mergeProductFilters(
  draft: ProductFilterDraft,
  current: ProductFilters = {},
): ProductFilters {
  const next: ProductFilters = { ...current };

  const category = draft.category.trim();
  if (category) {
    next.category = category;
  } else {
    delete next.category;
  }

  const minPrice = parsePrice(draft.minPrice);
  if (minPrice !== undefined && !Number.isNaN(minPrice)) {
    next.minPrice = minPrice;
  } else {
    delete next.minPrice;
  }

  const maxPrice = parsePrice(draft.maxPrice);
  if (maxPrice !== undefined && !Number.isNaN(maxPrice)) {
    next.maxPrice = maxPrice;
  } else {
    delete next.maxPrice;
  }

  return next;
}

export function validateProductFilterDraft(draft: ProductFilterDraft): ProductFilterErrors {
  const errors: ProductFilterErrors = {};
  const minPrice = parsePrice(draft.minPrice);
  const maxPrice = parsePrice(draft.maxPrice);

  if (minPrice !== undefined && (Number.isNaN(minPrice) || minPrice < 0)) {
    errors.minPrice = "Informe um valor válido.";
  }

  if (maxPrice !== undefined && (Number.isNaN(maxPrice) || maxPrice < 0)) {
    errors.maxPrice = "Informe um valor válido.";
  }

  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    Number.isFinite(minPrice) &&
    Number.isFinite(maxPrice) &&
    minPrice > maxPrice
  ) {
    errors.maxPrice = "O máximo deve ser maior ou igual ao mínimo.";
  }

  return errors;
}

function parsePrice(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }

  return Number(trimmed.replace(",", "."));
}
