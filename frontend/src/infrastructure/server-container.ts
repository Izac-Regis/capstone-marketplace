import "server-only";

import { cookies } from "next/headers";
import { CartUseCases } from "@/application/usecases/cart-use-cases";
import { CategoryUseCases } from "@/application/usecases/category-use-cases";
import { FavoriteUseCases } from "@/application/usecases/favorite-use-cases";
import { OrderUseCases } from "@/application/usecases/order-use-cases";
import { ProductUseCases } from "@/application/usecases/product-use-cases";
import { ReviewUseCases } from "@/application/usecases/review-use-cases";
import { serverEnv } from "./config/server-env";
import { FetchHttpClient } from "./http/http-client";
import { HttpCartRepository } from "./repositories/http-cart-repository";
import { HttpCategoryRepository } from "./repositories/http-category-repository";
import { HttpFavoriteRepository } from "./repositories/http-favorite-repository";
import { HttpOrderRepository } from "./repositories/http-order-repository";
import { HttpProductRepository } from "./repositories/http-product-repository";
import { HttpReviewRepository } from "./repositories/http-review-repository";

export interface ServerContainer {
  products: ProductUseCases;
  categories: CategoryUseCases;
  cart: CartUseCases;
  favorites: FavoriteUseCases;
  orders: OrderUseCases;
  reviews: ReviewUseCases;
}

// composition root do servidor; cookies() torna a rota dinâmica
export async function getServerContainer(): Promise<ServerContainer> {
  const cookieStore = await cookies();
  const token = cookieStore.get(serverEnv.authCookieName)?.value ?? null;

  const http = new FetchHttpClient({
    baseUrl: serverEnv.apiUrl,
    getToken: () => token,
  });

  return {
    products: new ProductUseCases(new HttpProductRepository(http)),
    categories: new CategoryUseCases(new HttpCategoryRepository(http)),
    cart: new CartUseCases(new HttpCartRepository(http)),
    favorites: new FavoriteUseCases(new HttpFavoriteRepository(http)),
    orders: new OrderUseCases(new HttpOrderRepository(http)),
    reviews: new ReviewUseCases(new HttpReviewRepository(http)),
  };
}
