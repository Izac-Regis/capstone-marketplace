import { AdminSellerApplicationUseCases } from "@/application/usecases/admin-seller-application-use-cases";
import { AuthUseCases } from "@/application/usecases/auth-use-cases";
import { CartUseCases } from "@/application/usecases/cart-use-cases";
import { CategoryUseCases } from "@/application/usecases/category-use-cases";
import { FavoriteUseCases } from "@/application/usecases/favorite-use-cases";
import { OrderUseCases } from "@/application/usecases/order-use-cases";
import { ProductUseCases } from "@/application/usecases/product-use-cases";
import { ReviewUseCases } from "@/application/usecases/review-use-cases";
import { SellerApplicationUseCases } from "@/application/usecases/seller-application-use-cases";
import { FetchHttpClient } from "./http/http-client";
import { HttpAdminSellerApplicationRepository } from "./repositories/http-admin-seller-application-repository";
import { HttpAuthRepository } from "./repositories/http-auth-repository";
import { HttpCartRepository } from "./repositories/http-cart-repository";
import { HttpCategoryRepository } from "./repositories/http-category-repository";
import { HttpFavoriteRepository } from "./repositories/http-favorite-repository";
import { HttpOrderRepository } from "./repositories/http-order-repository";
import { HttpProductRepository } from "./repositories/http-product-repository";
import { HttpReviewRepository } from "./repositories/http-review-repository";
import { HttpSellerApplicationRepository } from "./repositories/http-seller-application-repository";

// composition root do browser; no servidor use getServerContainer()
const bffHttp = new FetchHttpClient({ baseUrl: "" });
const apiHttp = new FetchHttpClient({ baseUrl: "/api/proxy" });

export const container = {
  auth: new AuthUseCases(new HttpAuthRepository(bffHttp)),
  products: new ProductUseCases(new HttpProductRepository(apiHttp)),
  categories: new CategoryUseCases(new HttpCategoryRepository(apiHttp)),
  cart: new CartUseCases(new HttpCartRepository(apiHttp)),
  favorites: new FavoriteUseCases(new HttpFavoriteRepository(apiHttp)),
  orders: new OrderUseCases(new HttpOrderRepository(apiHttp)),
  reviews: new ReviewUseCases(new HttpReviewRepository(apiHttp)),
  sellerApplication: new SellerApplicationUseCases(new HttpSellerApplicationRepository(bffHttp)),
  adminSellerApplication: new AdminSellerApplicationUseCases(
    new HttpAdminSellerApplicationRepository(apiHttp),
  ),
} as const;

export type AppContainer = typeof container;
