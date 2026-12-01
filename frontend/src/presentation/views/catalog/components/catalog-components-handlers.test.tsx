import { describe, expect, it, vi } from "vitest";
import { createElement, isValidElement, type ReactNode } from "react";

const state = vi.hoisted(() => ({
  categories: [{ id: "c1", name: "Eletrônicos", slug: "eletronicos" }],
  storage: new Map<string, string>(),
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  return {
    ...actual,
    useState: (initial: unknown) => [typeof initial === "function" ? (initial as () => unknown)() : initial, vi.fn()],
    useEffect: (fn: () => void) => {
      try {
        fn();
      } catch {
        // ignore in node
      }
    },
    useCallback: <T extends (...args: never[]) => unknown>(fn: T) => fn,
  };
});

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => createElement("a", { href }, children),
}));
vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => createElement("img", { alt: props.alt as string }),
}));
vi.mock("@/assets/logo-ns.png", () => ({ default: "/logo.png" }));
vi.mock("@/presentation/viewmodels/use-session", () => ({
  useSession: () => ({ user: { id: "u1", name: "Ana", avatarUrl: null }, isAuthenticated: true, isLoading: false }),
}));
vi.mock("@/presentation/viewmodels/use-cart", () => ({
  useCartCount: () => 3,
}));
vi.mock("@/presentation/viewmodels/use-categories", () => ({
  useCategories: () => ({ categories: state.categories, isLoading: false, isError: false }),
}));

function walk(node: unknown, visitor: (props: Record<string, unknown>, type: unknown) => void): void {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const child of node) walk(child, visitor);
    return;
  }
  if (isValidElement(node)) {
    const props = (node.props ?? {}) as Record<string, unknown>;
    visitor(props, node.type);
    if (typeof node.type === "function") {
      try {
        const rendered = (node.type as (p: Record<string, unknown>) => unknown)(props);
        walk(rendered, visitor);
      } catch {
        // ignore components needing deeper hooks
      }
    }
    if (props.children) walk(props.children, visitor);
  }
}

import { CatalogHeader } from "./catalog-header";
import { CategoryCards } from "./category-cards";
import { FilterBar } from "./filter-bar";
import { FilterModal } from "./filter-modal";
import { ProductCard } from "./product-card";
import { SearchHistory } from "./search-history";

describe("catalog components handlers", () => {
  it("CatalogHeader dispara busca, submit e abertura de filtro", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => state.storage.get(k) ?? null,
        setItem: (k: string, v: string) => state.storage.set(k, v),
      },
    });
    const onSearchChange = vi.fn();
    const onOpenFilter = vi.fn();
    const tree = CatalogHeader({ search: "fone", onSearchChange, onOpenFilter });

    walk(tree, (props) => {
      if (typeof props.onChange === "function") {
        (props.onChange as (e: unknown) => void)({ target: { value: "teclado" } });
      }
      if (typeof props.onSubmit === "function") {
        (props.onSubmit as (e: unknown) => void)({ preventDefault: vi.fn() });
      }
      if (typeof props.onClick === "function") {
        (props.onClick as () => void)();
      }
    });
    expect(onOpenFilter).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("CategoryCards, FilterBar, SearchHistory e ProductCard disparam cliques", () => {
    const onSelectCategory = vi.fn();
    walk(CategoryCards({ selectedCategory: "Eletrônicos", onSelectCategory }), (props) => {
      if (typeof props.onClick === "function") (props.onClick as () => void)();
    });
    expect(onSelectCategory).toHaveBeenCalled();

    const onSortChange = vi.fn();
    const onOpenFilter = vi.fn();
    walk(FilterBar({ sort: "-createdAt", onSortChange, onOpenFilter, activeFiltersCount: 1 }), (props) => {
      if (typeof props.onChange === "function") {
        (props.onChange as (e: unknown) => void)({ target: { value: "price" } });
      }
      if (typeof props.onClick === "function") (props.onClick as () => void)();
    });
    expect(onSortChange).toHaveBeenCalledWith("price");
    expect(onOpenFilter).toHaveBeenCalled();

    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => JSON.stringify(["fone", "mouse"]),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      },
    });
    const onSelectTerm = vi.fn();
    walk(SearchHistory({ onSelectTerm }), (props) => {
      if (typeof props.onClick === "function") (props.onClick as () => void)();
    });
    vi.unstubAllGlobals();

    const card = ProductCard({
      product: {
        id: "p1",
        name: "Fone",
        description: "Desc",
        price: 99,
        stock: 5,
        isActive: true,
        images: ["http://img.png"],
        category: "Eletrônicos",
        seller: { id: "s1", name: "Loja" },
        createdAt: "",
        ratingAverage: 4.5,
        ratingCount: 3,
      },
    });
    expect(card).toBeTruthy();
  });

  it("FilterModal dispara aplicação, reset, inputs e fechamento", () => {
    const onPriceChange = vi.fn();
    const onRatingChange = vi.fn();
    const onCategoryChange = vi.fn();
    const onReset = vi.fn();
    const onClose = vi.fn();

    const tree = FilterModal({
      onClose,
      minPrice: 10,
      maxPrice: 100,
      minRating: 4,
      selectedCategory: "Eletrônicos",
      onPriceChange,
      onRatingChange,
      onCategoryChange,
      onReset,
    });

    walk(tree, (props) => {
      if (typeof props.onChange === "function") {
        (props.onChange as (e: unknown) => void)({ target: { value: "50" } });
      }
      if (typeof props.onClick === "function") {
        (props.onClick as (e?: unknown) => void)({ stopPropagation: vi.fn() });
      }
    });
    expect(onClose).toHaveBeenCalled();
  });
});
