import type { Page } from "../entities/common";
import type { BuyerOrder, CheckoutInput, CheckoutResult, SellerOrder } from "../entities/order";

export interface OrderRepository {
  checkout(input: CheckoutInput): Promise<CheckoutResult>;
  listBuyerOrders(page?: number, size?: number): Promise<Page<BuyerOrder>>;
  getBuyerOrder(requestId: string): Promise<BuyerOrder>;
  // exige papel SELLER
  listSellerOrders(page?: number, size?: number): Promise<Page<SellerOrder>>;
  getSellerOrder(orderId: string): Promise<SellerOrder>;
}
