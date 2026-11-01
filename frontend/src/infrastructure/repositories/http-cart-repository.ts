import type { AddCartItemInput, Cart, UpdateCartItemQuantityInput } from "@/domain/entities/cart";
import type { CartRepository } from "@/domain/repositories/cart-repository";
import type { HttpClient } from "../http/http-client";

export class HttpCartRepository implements CartRepository {
  constructor(private readonly http: HttpClient) {}

  get(): Promise<Cart> {
    return this.http.get<Cart>("/v1/cart");
  }

  addItem(input: AddCartItemInput): Promise<Cart> {
    return this.http.post<Cart>("/v1/cart/items", { body: input });
  }

  updateItemQuantity(productId: string, input: UpdateCartItemQuantityInput): Promise<Cart> {
    return this.http.patch<Cart>(`/v1/cart/items/${encodeURIComponent(productId)}`, {
      body: input,
    });
  }

  async removeItem(productId: string): Promise<void> {
    await this.http.delete<void>(`/v1/cart/items/${encodeURIComponent(productId)}`);
  }
}
