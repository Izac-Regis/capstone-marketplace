import type { Page } from "@/domain/entities/common";
import type {
  BuyerOrder,
  CheckoutInput,
  CheckoutResult,
  SellerOrder,
} from "@/domain/entities/order";
import type { OrderRepository } from "@/domain/repositories/order-repository";
import type { HttpClient } from "../http/http-client";

export class HttpOrderRepository implements OrderRepository {
  constructor(private readonly http: HttpClient) {}

  checkout(input: CheckoutInput): Promise<CheckoutResult> {
    return this.http.post<CheckoutResult>("/v1/orders/checkout", { body: input });
  }

  listBuyerOrders(page = 0, size = 20): Promise<Page<BuyerOrder>> {
    return this.http.get<Page<BuyerOrder>>("/v1/orders", { query: { page, size } });
  }

  getBuyerOrder(requestId: string): Promise<BuyerOrder> {
    return this.http.get<BuyerOrder>(`/v1/orders/${encodeURIComponent(requestId)}`);
  }

  listSellerOrders(page = 0, size = 20): Promise<Page<SellerOrder>> {
    return this.http.get<Page<SellerOrder>>("/v1/orders/seller", { query: { page, size } });
  }

  getSellerOrder(orderId: string): Promise<SellerOrder> {
    return this.http.get<SellerOrder>(`/v1/orders/seller/${encodeURIComponent(orderId)}`);
  }
}
