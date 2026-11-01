import type { AddCartItemInput, Cart, UpdateCartItemQuantityInput } from "../entities/cart";

export interface CartRepository {
  get(): Promise<Cart>;
  addItem(input: AddCartItemInput): Promise<Cart>;
  updateItemQuantity(productId: string, input: UpdateCartItemQuantityInput): Promise<Cart>;
  removeItem(productId: string): Promise<void>;
}
