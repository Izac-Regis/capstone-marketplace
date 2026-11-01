import type { AddCartItemInput, Cart, UpdateCartItemQuantityInput } from "@/domain/entities/cart";
import type { CartRepository } from "@/domain/repositories/cart-repository";

export class CartUseCases {
  constructor(private readonly repository: CartRepository) {}

  get(): Promise<Cart> {
    return this.repository.get();
  }

  addItem(input: AddCartItemInput): Promise<Cart> {
    return this.repository.addItem(input);
  }

  updateItemQuantity(productId: string, input: UpdateCartItemQuantityInput): Promise<Cart> {
    return this.repository.updateItemQuantity(productId, input);
  }

  removeItem(productId: string): Promise<void> {
    return this.repository.removeItem(productId);
  }
}
