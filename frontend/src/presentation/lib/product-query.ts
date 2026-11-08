import {
  DEFAULT_PRODUCT_PAGE,
  DEFAULT_PRODUCT_PAGE_SIZE,
  DEFAULT_PRODUCT_SORT,
  isProductSort,
  MAX_PRODUCT_PAGE_SIZE,
  type ProductFilters,
  type ProductListQuery,
} from "@/domain/entities/product";

export function parseProductQuery(params: URLSearchParams): ProductListQuery {
  const filters: ProductFilters = {};

  const name = params.get("filter[name]")?.trim();
  if (name) {
    filters.name = name;
  }

  const category = params.get("filter[category]")?.trim();
  if (category) {
    filters.category = category;
  }

  const sellerId = params.get("filter[sellerId]")?.trim();
  if (sellerId) {
    filters.sellerId = sellerId;
  }

  const minPrice = parseDecimal(params.get("filter[minPrice]"));
  if (minPrice !== undefined) {
    filters.minPrice = minPrice;
  }

  const maxPrice = parseDecimal(params.get("filter[maxPrice]"));
  if (maxPrice !== undefined) {
    filters.maxPrice = maxPrice;
  }

  const sortParam = params.get("sort");
  const page = parsePage(params.get("page[number]"));
  const size = parsePageSize(params.get("page[size]"));

  return {
    filters,
    sort: isProductSort(sortParam) ? sortParam : DEFAULT_PRODUCT_SORT,
    page,
    size,
  };
}

export function toProductSearchParams(query: ProductListQuery): URLSearchParams {
  const params = new URLSearchParams();
  const filters = query.filters ?? {};

  if (filters.name?.trim()) {
    params.set("filter[name]", filters.name.trim());
  }
  if (filters.category?.trim()) {
    params.set("filter[category]", filters.category.trim());
  }
  if (filters.sellerId?.trim()) {
    params.set("filter[sellerId]", filters.sellerId.trim());
  }
  if (filters.minPrice !== undefined) {
    params.set("filter[minPrice]", String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined) {
    params.set("filter[maxPrice]", String(filters.maxPrice));
  }

  const sort = query.sort ?? DEFAULT_PRODUCT_SORT;
  if (sort !== DEFAULT_PRODUCT_SORT) {
    params.set("sort", sort);
  }

  const page = query.page ?? DEFAULT_PRODUCT_PAGE;
  if (page !== DEFAULT_PRODUCT_PAGE) {
    params.set("page[number]", String(page));
  }

  const size = query.size ?? DEFAULT_PRODUCT_PAGE_SIZE;
  if (size !== DEFAULT_PRODUCT_PAGE_SIZE) {
    params.set("page[size]", String(size));
  }

  return params;
}

export function countActiveFilters(query: ProductListQuery): number {
  const filters = query.filters ?? {};

  return [
    filters.name,
    filters.category,
    filters.sellerId,
    filters.minPrice,
    filters.maxPrice,
  ].filter((value) => {
    if (typeof value === "string") {
      return value.trim().length > 0;
    }
    return value !== undefined;
  }).length;
}

function parseDecimal(value: string | null): number | undefined {
  if (value === null || value.trim() === "") {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function parsePage(value: string | null): number {
  if (value === null) {
    return DEFAULT_PRODUCT_PAGE;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : DEFAULT_PRODUCT_PAGE;
}

function parsePageSize(value: string | null): number {
  if (value === null) {
    return DEFAULT_PRODUCT_PAGE_SIZE;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return DEFAULT_PRODUCT_PAGE_SIZE;
  }

  return Math.min(parsed, MAX_PRODUCT_PAGE_SIZE);
}
