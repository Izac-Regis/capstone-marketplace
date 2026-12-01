import { describe, expect, it, vi } from "vitest";
import { createElement, isValidElement, type ReactNode } from "react";
import type { Product } from "@/domain/entities/product";

const state = vi.hoisted(() => ({
  push: vi.fn(),
  logout: vi.fn().mockResolvedValue(undefined),
  refetch: vi.fn(),
  updateQuantity: vi.fn().mockResolvedValue(undefined),
  removeItem: vi.fn().mockResolvedValue(undefined),
  confirmCheckout: vi.fn().mockResolvedValue({ id: "o1", items: [], totalValue: 100 }),
  removeFavorite: vi.fn().mockResolvedValue(undefined),
  approve: vi.fn().mockResolvedValue({}),
  reject: vi.fn().mockResolvedValue({}),
  setState: vi.fn(),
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
  };
});
vi.mock("next/link", () => ({ default: ({ children }: { children: ReactNode }) => children }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: state.push }) }));
vi.mock("@/assets/logo-ns.png", () => ({ default: "/logo.png" }));

vi.mock("@/presentation/viewmodels/use-session", () => ({
  useSession: () => ({
    user: { id: "u1", name: "Maria Silva", email: "m@test.com", role: "ADMIN", createdAt: "2026-01-01T00:00:00Z" },
    isAuthenticated: true,
    isLoading: false,
    logout: state.logout,
  }),
}));
vi.mock("@/presentation/viewmodels/use-cart", () => ({
  useCartCount: () => 1,
  useCart: () => ({
    user: { id: "u1", name: "Maria" },
    isAuthenticated: true,
    isSessionLoading: false,
    items: [{ productId: "p1", nameProduct: "Fone", sellerId: "s1", unitPrice: 50, quantity: 2, subtotal: 100 }],
    totalPrice: 100,
    isLoading: false,
    isError: false,
    error: null,
    refetch: state.refetch,
    updateQuantity: state.updateQuantity,
    updatingId: null,
    isUpdating: false,
    updateError: null,
    removeItem: state.removeItem,
    removingId: null,
    isRemoving: false,
    removeError: null,
  }),
}));
vi.mock("@/presentation/viewmodels/use-checkout", () => ({
  useCheckout: () => ({
    user: { id: "u1", name: "Maria" },
    isAuthenticated: true,
    isSessionLoading: false,
    items: [{ productId: "p1", nameProduct: "Fone", sellerId: "s1", unitPrice: 50, quantity: 2, subtotal: 100 }],
    totalPrice: 100,
    isCartLoading: false,
    isCartError: false,
    cartError: null,
    refetchCart: state.refetch,
    confirmCheckout: state.confirmCheckout,
    isConfirming: false,
    checkoutResult: null,
    checkoutError: null,
    resetCheckout: vi.fn(),
  }),
}));
vi.mock("@/presentation/viewmodels/use-favorites", () => ({
  useFavorites: () => ({
    user: { id: "u1" },
    isAuthenticated: true,
    isSessionLoading: false,
    items: [{ productId: "p1", name: "Fone", price: 50, isActive: true }],
    pageData: { content: [], currentPage: 0, pageSize: 20, totalPages: 2, totalElements: 25 },
    isLoading: false,
    isError: false,
    error: null,
    refetch: state.refetch,
    removeFavorite: state.removeFavorite,
  }),
}));
vi.mock("@/presentation/viewmodels/use-orders", () => ({
  useBuyerOrders: () => ({
    user: { id: "u1" },
    isAuthenticated: true,
    isSessionLoading: false,
    orders: [{ id: "o1", requestStatus: "CONFIRMED", paymentStatus: "APPROVED", totalPrice: 100, createdAt: "2026-01-01T00:00:00Z", itens: [] }],
    pageData: { currentPage: 0, totalPages: 2, totalElements: 25 },
    isLoading: false,
    isError: false,
    error: null,
    refetch: state.refetch,
  }),
  useSellerOrders: () => ({
    user: { id: "s1", role: "SELLER" },
    isAuthenticated: true,
    isSeller: true,
    isSessionLoading: false,
    orders: [{ requestId: "o1", requestDate: "2026-01-01T00:00:00Z", requestStatus: "CONFIRMED", paymentStatus: "APPROVED", sellerSubtotal: 100, sellerItems: [] }],
    pageData: { currentPage: 0, totalPages: 2, totalElements: 25 },
    isLoading: false,
    isError: false,
    error: null,
    refetch: state.refetch,
  }),
}));
vi.mock("@/presentation/viewmodels/use-admin-seller-applications", () => ({
  useAdminSellerApplications: () => ({
    user: { id: "a1", role: "ADMIN" },
    isAuthenticated: true,
    isAdmin: true,
    isSessionLoading: false,
    applications: [
      { id: "sa1", userId: "u2", applicantName: "João", storeName: "Loja", description: "Desc", status: "PENDING", createdAt: "2026-01-01T00:00:00Z" },
    ],
    totalPages: 2,
    totalElements: 25,
    isLoading: false,
    isError: false,
    error: null,
    refetch: state.refetch,
    approve: state.approve,
    reject: state.reject,
    isMutating: false,
    mutatingId: null,
    mutationError: null,
    resetMutationError: vi.fn(),
  }),
}));
vi.mock("@/presentation/viewmodels/use-seller-application-status", () => ({
  useSellerApplicationStatus: () => ({ application: null, isLoading: false, error: null, refetch: state.refetch }),
}));
vi.mock("@/presentation/viewmodels/use-profile", () => ({
  useProfile: () => ({
    user: { id: "u1", name: "Maria Silva", email: "m@test.com", role: "ADMIN", createdAt: "2026-01-01T00:00:00Z" },
    isAuthenticated: true,
    isLoading: false,
    updateProfile: vi.fn().mockResolvedValue({}),
    updateProfilePhoto: vi.fn().mockResolvedValue({}),
    updatePassword: vi.fn().mockResolvedValue({}),
    isUpdatingProfile: false,
    isUpdatingProfilePhoto: false,
    isUpdatingPassword: false,
    profileError: null,
    profilePhotoError: null,
    passwordError: null,
    resetProfileState: vi.fn(),
    resetProfilePhotoState: vi.fn(),
    resetPasswordState: vi.fn(),
  }),
}));
vi.mock("@/presentation/viewmodels/use-seller-products", () => ({
  useSellerProducts: () => ({
    user: { id: "s1", role: "SELLER" },
    isSessionLoading: false,
    isSeller: true,
    products: [],
    totalProducts: 0,
    isLoading: false,
    isError: false,
    error: null,
    refetch: state.refetch,
    updateProduct: vi.fn().mockResolvedValue({}),
    isUpdating: false,
    updateError: null,
    resetUpdateState: vi.fn(),
    inactivate: vi.fn().mockResolvedValue({}),
    activate: vi.fn().mockResolvedValue({}),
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

function triggerHandlers(node: unknown): void {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const c of node) triggerHandlers(c);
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
        (props.onChange as (e?: unknown) => void)({ target: { value: "test", files: [] } });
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
        triggerHandlers((node.type as (p: Record<string, unknown>) => unknown)(props));
      } catch {
        // ignore
      }
    }
    if (props.children) triggerHandlers(props.children);
  }
}

import { SiteHeader } from "./layout/site-header";
import { CartView } from "./cart/cart-view";
import { CheckoutView } from "./checkout/checkout-view";
import { FavoritesView } from "./favorites/favorites-view";
import { OrdersView } from "./orders/orders-view";
import { SellerOrdersView } from "./seller/seller-orders-view";
import { AdminSellerApplicationsView } from "./admin/admin-seller-applications-view";
import { AccountHubView } from "./account/account-hub-view";
import { EditProductModal } from "./seller/components/edit-product-modal";

describe("interactive views handlers", () => {
  it("dispara handlers em SiteHeader, CartView, CheckoutView, FavoritesView, OrdersView", () => {
    vi.stubGlobal("window", { confirm: () => true });
    triggerHandlers(SiteHeader());
    expect(state.logout).toHaveBeenCalled();

    triggerHandlers(CartView());
    expect(state.updateQuantity).toHaveBeenCalled();
    expect(state.removeItem).toHaveBeenCalled();

    triggerHandlers(CheckoutView());
    expect(state.confirmCheckout).toHaveBeenCalled();

    triggerHandlers(FavoritesView());
    expect(state.removeFavorite).toHaveBeenCalled();

    triggerHandlers(OrdersView());
    triggerHandlers(SellerOrdersView());
    triggerHandlers(AdminSellerApplicationsView());
    expect(state.approve).toHaveBeenCalled();

    triggerHandlers(AccountHubView());
    const product: Product = {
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
    };
    triggerHandlers(
      createElement(EditProductModal, {
        product,
        isOpen: true,
        images: ["http://img1.png"],
        onClose: vi.fn(),
        onSubmit: vi.fn().mockResolvedValue(undefined),
        isLoading: false,
        errorMessage: null,
        onUploadImages: vi.fn().mockResolvedValue(undefined),
        onDeleteImage: vi.fn().mockResolvedValue(undefined),
        isChangingImages: false,
        imageError: null,
      }),
    );
    vi.unstubAllGlobals();
  });
});
