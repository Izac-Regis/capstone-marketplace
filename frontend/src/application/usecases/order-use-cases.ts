import type { Page } from "@/domain/entities/common";
import type {
  BuyerOrder,
  CheckoutInput,
  CheckoutResult,
  SellerOrder,
} from "@/domain/entities/order";
import type { OrderRepository } from "@/domain/repositories/order-repository";

export class OrderUseCases {
  constructor(private readonly repository: OrderRepository) {}

  checkout(input: CheckoutInput): Promise<CheckoutResult> {
    return this.repository.checkout(input);
  }

  listBuyerOrders(page?: number, size?: number): Promise<Page<BuyerOrder>> {
    return this.repository.listBuyerOrders(page, size);
  }

  getBuyerOrder(requestId: string): Promise<BuyerOrder> {
    return this.repository.getBuyerOrder(requestId);
  }

  listSellerOrders(page?: number, size?: number): Promise<Page<SellerOrder>> {
    return this.repository.listSellerOrders(page, size);
  }

  getSellerOrder(orderId: string): Promise<SellerOrder> {
    return this.repository.getSellerOrder(orderId);
  }
}
