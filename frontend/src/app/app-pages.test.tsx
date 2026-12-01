import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { AppError } from "@/domain/errors/app-error";

const state = vi.hoisted(() => ({
  notFoundError: new Error("NEXT_NOT_FOUND"),
  getById: vi.fn(),
  listByProduct: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw state.notFoundError;
  },
  usePathname: () => "/",
}));

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) =>
    createElement("a", { href }, children),
}));

vi.mock("@/infrastructure/server-container", () => ({
  getServerContainer: async () => ({
    products: { getById: state.getById },
    reviews: { listByProduct: state.listByProduct },
  }),
}));

vi.mock("@/presentation/views/layout/app-shell", () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => createElement("div", null, children),
}));
vi.mock("@/presentation/views/catalog/catalog-view", () => ({
  CatalogView: () => createElement("div", null, "CatalogView"),
}));
vi.mock("@/presentation/views/account/account-hub-view", () => ({
  AccountHubView: () => createElement("div", null, "AccountHubView"),
}));
vi.mock("@/presentation/views/admin/admin-seller-applications-view", () => ({
  AdminSellerApplicationsView: () => createElement("div", null, "AdminView"),
}));
vi.mock("@/presentation/views/cart/cart-view", () => ({
  CartView: () => createElement("div", null, "CartView"),
}));
vi.mock("@/presentation/views/checkout/checkout-view", () => ({
  CheckoutView: () => createElement("div", null, "CheckoutView"),
}));
vi.mock("@/presentation/views/favorites/favorites-view", () => ({
  FavoritesView: () => createElement("div", null, "FavoritesView"),
}));
vi.mock("@/presentation/views/auth/auth-card", () => ({
  AuthCard: ({ initialTab }: { initialTab?: string }) => createElement("div", null, `Auth:${initialTab}`),
}));
vi.mock("@/presentation/views/orders/orders-view", () => ({
  OrdersView: () => createElement("div", null, "OrdersView"),
}));
vi.mock("@/presentation/views/orders/order-detail-view", () => ({
  OrderDetailView: ({ orderId }: { orderId: string }) => createElement("div", null, `Order:${orderId}`),
}));
vi.mock("@/presentation/views/seller/seller-orders-view", () => ({
  SellerOrdersView: () => createElement("div", null, "SellerOrdersView"),
}));
vi.mock("@/presentation/views/seller/seller-order-detail-view", () => ({
  SellerOrderDetailView: ({ orderId }: { orderId: string }) => createElement("div", null, `SellerOrder:${orderId}`),
}));
vi.mock("@/presentation/views/seller/seller-products-view", () => ({
  SellerProductsView: () => createElement("div", null, "SellerProductsView"),
}));
vi.mock("@/presentation/views/seller/product-form-view", () => ({
  ProductFormView: () => createElement("div", null, "ProductFormView"),
}));
vi.mock("@/presentation/views/product/product-detail-view", () => ({
  ProductDetailView: ({ reviewsUnavailable }: { reviewsUnavailable: boolean }) =>
    createElement("div", null, `ProductDetail:${reviewsUnavailable}`),
}));

import RootLayout from "./layout";
import GlobalError from "./error";
import NotFound from "./not-found";
import { Providers } from "./providers";
import HomePage from "./page";
import AccountPage from "./account/page";
import AdminSellerApplicationsPage from "./admin/seller-applications/page";
import CartPage from "./cart/page";
import CheckoutPage from "./checkout/page";
import FavoritesPage from "./favorites/page";
import LoginPage from "./login/page";
import RegisterPage from "./register/page";
import OrdersPage from "./orders/page";
import OrderDetailPage from "./orders/[orderId]/page";
import SellerOrdersPage from "./seller/orders/page";
import SellerOrderDetailPage from "./seller/orders/[orderId]/page";
import SellerProductsPage from "./seller/products/page";
import NewSellerProductPage from "./seller/products/new/page";
import ProductNotFound from "./products/[productId]/not-found";
import ProductDetailPage from "./products/[productId]/page";

describe("Next.js app pages & layout", () => {
  it("renderiza layout, error, not-found, providers e páginas estáticas", async () => {
    expect(renderToString(createElement(Providers, null, "App"))).toContain("App");
    expect(renderToString(createElement(RootLayout, null, "Body"))).toContain("Body");
    const err = Object.assign(new Error("boom"), { digest: "d1" });
    expect(renderToString(createElement(GlobalError, { error: err, reset: vi.fn() }))).toContain("d1");
    expect(renderToString(createElement(GlobalError, { error: new Error("boom"), reset: vi.fn() }))).toContain("Algo deu errado");
    expect(renderToString(createElement(NotFound))).toContain("404");
    expect(renderToString(createElement(ProductNotFound))).toBeTruthy();

    expect(renderToString(createElement(HomePage))).toContain("CatalogView");
    expect(renderToString(createElement(AccountPage))).toContain("AccountHubView");
    expect(renderToString(createElement(AdminSellerApplicationsPage))).toContain("AdminView");
    expect(renderToString(createElement(CartPage))).toContain("CartView");
    expect(renderToString(createElement(CheckoutPage))).toContain("CheckoutView");
    expect(renderToString(createElement(FavoritesPage))).toContain("FavoritesView");
    expect(renderToString(createElement(LoginPage))).toContain("Auth:login");
    expect(renderToString(createElement(RegisterPage))).toContain("Auth:signup");
    expect(renderToString(createElement(OrdersPage))).toContain("OrdersView");
    expect(renderToString(await OrderDetailPage({ params: Promise.resolve({ orderId: "o1" }) }))).toContain("Order:o1");
    expect(renderToString(createElement(SellerOrdersPage))).toContain("SellerOrdersView");
    expect(renderToString(await SellerOrderDetailPage({ params: Promise.resolve({ orderId: "o2" }) }))).toContain("SellerOrder:o2");
    expect(renderToString(createElement(SellerProductsPage))).toContain("SellerProductsView");
    expect(renderToString(createElement(NewSellerProductPage))).toContain("ProductFormView");
  });

  it("ProductDetailPage cobre sucesso, falha de reviews, not-found e erro genérico", async () => {
    await expect(ProductDetailPage({ params: Promise.resolve({ productId: "  " }) })).rejects.toThrow("NEXT_NOT_FOUND");

    state.getById.mockRejectedValueOnce(new AppError("not-found", "missing"));
    await expect(ProductDetailPage({ params: Promise.resolve({ productId: "p1" }) })).rejects.toThrow("NEXT_NOT_FOUND");

    state.getById.mockRejectedValueOnce(new Error("db down"));
    await expect(ProductDetailPage({ params: Promise.resolve({ productId: "p1" }) })).rejects.toThrow("db down");

    state.getById.mockResolvedValue({ id: "p1" });
    state.listByProduct.mockResolvedValueOnce({ content: [], currentPage: 0, pageSize: 20, totalPages: 0, totalElements: 0 });
    expect(renderToString(await ProductDetailPage({ params: Promise.resolve({ productId: "p1" }) }))).toContain("ProductDetail:false");

    state.listByProduct.mockRejectedValueOnce(new Error("reviews down"));
    expect(renderToString(await ProductDetailPage({ params: Promise.resolve({ productId: "p1" }) }))).toContain("ProductDetail:true");
  });
});
