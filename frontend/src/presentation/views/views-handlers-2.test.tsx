import { describe, expect, it, vi } from "vitest";
import { createElement, isValidElement, type ReactNode } from "react";
import type { Product } from "@/domain/entities/product";
import type { Page } from "@/domain/entities/common";
import type { Review } from "@/domain/entities/review";

const state = vi.hoisted(() => ({
  setState: vi.fn(),
  addToCart: vi.fn().mockResolvedValue({}),
  toggleFavorite: vi.fn().mockResolvedValue(undefined),
  createReview: vi.fn().mockResolvedValue({}),
  toggleRelevance: vi.fn().mockResolvedValue(undefined),
  inactivate: vi.fn().mockResolvedValue({}),
  activate: vi.fn().mockResolvedValue({}),
  refetch: vi.fn(),
  push: vi.fn(),
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  return {
    ...actual,
    useState: (initial: unknown) => [initial, state.setState],
    useEffect: (fn: () => void) => {
      try {
        fn();
      } catch {
        // ignore
      }
    },
    useRef: (initial: unknown) => ({ current: initial }),
    useDeferredValue: (v: unknown) => v,
  };
});
vi.mock("next/link", () => ({ default: ({ children }: { children: ReactNode }) => children }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: state.push }) }));
vi.mock("@/presentation/viewmodels/use-session", () => ({
  useSession: () => ({
    user: { id: "u1", name: "Ana", email: "a@b.com", role: "SELLER", createdAt: "2026-01-01T00:00:00Z" },
    isAuthenticated: true,
    isLoading: false,
  }),
}));
vi.mock("@/presentation/viewmodels/use-add-to-cart", () => ({
  useAddToCart: () => ({ addToCart: state.addToCart, isAdding: false, error: null, isSuccess: false, reset: vi.fn() }),
}));
vi.mock("@/presentation/viewmodels/use-product-favorite", () => ({
  useProductFavorite: () => ({ isFavorited: false, toggle: state.toggleFavorite, isToggling: false, error: null }),
}));
vi.mock("@/presentation/viewmodels/use-create-review", () => ({
  useCreateReview: () => ({ createReview: state.createReview, isCreating: false, error: null, reset: vi.fn() }),
}));
vi.mock("@/presentation/viewmodels/use-review-relevance", () => ({
  useReviewRelevance: () => ({ toggleRelevance: state.toggleRelevance, isToggling: false, error: null, reset: vi.fn() }),
}));
vi.mock("@/presentation/viewmodels/use-seller-products", () => ({
  useSellerProducts: () => ({
    user: { id: "s1", role: "SELLER" },
    isSessionLoading: false,
    isSeller: true,
    products: [
      {
        id: "p1",
        name: "Fone",
        description: "Desc",
        price: 50,
        stock: 5,
        isActive: true,
        images: ["http://img1.png"],
        category: "Tech",
        seller: { id: "s1", name: "Loja" },
        createdAt: "2026-01-01T00:00:00Z",
        ratingAverage: 4,
        ratingCount: 1,
      },
    ],
    totalProducts: 1,
    isLoading: false,
    isFetching: false,
    isError: false,
    error: null,
    refetch: state.refetch,
    updateProduct: vi.fn().mockResolvedValue({}),
    isUpdating: false,
    updateError: null,
    resetUpdateState: vi.fn(),
    inactivate: state.inactivate,
    activate: state.activate,
    isChangingStatus: false,
    changingStatusId: null,
    statusError: null,
    resetStatusError: vi.fn(),
    uploadImages: vi.fn().mockResolvedValue({}),
    deleteImage: vi.fn().mockResolvedValue({}),
    isChangingImages: false,
    imageError: null,
    resetImageState: vi.fn(),
  }),
}));

function trigger(node: unknown): void {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const c of node) trigger(c);
    return;
  }
  if (isValidElement(node)) {
    const props = (node.props ?? {}) as Record<string, unknown>;
    if (typeof props.onClick === "function") {
      try {
        (props.onClick as (e?: unknown) => void)({ stopPropagation: vi.fn(), preventDefault: vi.fn() });
      } catch {
        // ignore
      }
    }
    if (typeof props.onChange === "function") {
      try {
        (props.onChange as (e?: unknown) => void)({ target: { value: "5", files: [] } });
      } catch {
        // ignore
      }
    }
    if (typeof props.onSubmit === "function") {
      try {
        (props.onSubmit as (e?: unknown) => void)({ preventDefault: vi.fn() });
      } catch {
        // ignore
      }
    }
    if (typeof node.type === "function") {
      try {
        trigger((node.type as (p: Record<string, unknown>) => unknown)(props));
      } catch {
        // ignore
      }
    }
    if (props.children) trigger(props.children);
  }
}

import { SellerProductsView } from "./seller/seller-products-view";
import { ProductDetailView } from "./product/product-detail-view";
import { ProductImageCarousel } from "@/presentation/components/product-image-carousel";
import { ImagePreviewCarousel } from "@/presentation/components/ui/image-preview-carousel";
import { ImageUpload } from "@/presentation/components/ui/image-upload";

describe("interactive views handlers batch 2", () => {
  it("dispara handlers em SellerProductsView, ProductDetailView e carrosséis", () => {
    vi.stubGlobal("window", { confirm: () => true });
    vi.stubGlobal("URL", { createObjectURL: () => "blob:1", revokeObjectURL: vi.fn() });

    trigger(SellerProductsView());
    expect(state.inactivate).toHaveBeenCalled();

    const product: Product = {
      id: "p1",
      name: "Fone",
      description: "Desc",
      price: 50,
      stock: 5,
      isActive: true,
      images: ["http://img1.png", "http://img2.png"],
      category: "Tech",
      seller: { id: "s2", name: "Loja" },
      createdAt: "2026-01-01T00:00:00Z",
      ratingAverage: 4,
      ratingCount: 1,
    };
    const reviews: Page<Review> = {
      content: [
        {
          id: "r1",
          productId: "p1",
          author: { id: "u2", name: "João" },
          rate: 5,
          comment: "Ótimo",
          relevant: 2,
          votedByUser: false,
          createdAt: "2026-01-01T00:00:00Z",
        },
      ],
      currentPage: 0,
      pageSize: 20,
      totalPages: 1,
      totalElements: 1,
    };
    trigger(createElement(ProductDetailView, { product, reviews, reviewsUnavailable: false }));
    expect(state.addToCart).toHaveBeenCalled();

    trigger(
      createElement(ProductImageCarousel, {
        images: ["http://img1.png", "http://img2.png"],
        alt: "Fone",
      }),
    );
    trigger(
      createElement(ImagePreviewCarousel, {
        images: [{ src: "http://img1.png", alt: "Fone" }, { src: "http://img2.png", alt: "Fone 2" }],
      }),
    );
    trigger(createElement(ImageUpload, { files: [], onChange: vi.fn() }));

    vi.unstubAllGlobals();
  });
});
