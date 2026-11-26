import type { IsoDateString } from "./common";

export type OrderStatus = "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
export type PaymentStatus = "PENDING" | "APPROVED" | "REJECTED";
export type PaymentMethod = "CREDIT_CARD_MOCK" | "CREDIT_CARD" | "DEBIT_CARD" | "PIX" | "BOLETO";

export interface BuyerOrderItem {
  productId: string;
  sellerId: string;
  productNameSnapshot: string;
  productDescriptionSnapshot?: string | null;
  productImageUrlSnapshot?: string | null;
  productCategorySnapshot?: string | null;
  unitPriceSnapshot: number;
  quantity: number;
  subtotal: number;
  snapshottedAt?: IsoDateString | null;
}

export interface BuyerOrder {
  id: string;
  requestStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  itens: BuyerOrderItem[];
  totalPrice: number;
  createdAt: IsoDateString;
}

export interface SellerOrderItem {
  productId: string;
  productNameSnapshot: string;
  productDescriptionSnapshot?: string | null;
  productImageUrlSnapshot?: string | null;
  productCategorySnapshot?: string | null;
  quantity: number;
  unitPriceSnapshot: number;
  subtotal: number;
  snapshottedAt?: IsoDateString | null;
}

export interface SellerOrder {
  requestId: string;
  requestDate: IsoDateString;
  requestStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  sellerItems: SellerOrderItem[];
  sellerSubtotal: number;
}

export interface CheckoutOrderItem {
  productId: string;
  buyerId: string;
  productNameSnapshot: string;
  productDescriptionSnapshot?: string | null;
  productImageUrlSnapshot?: string | null;
  productCategorySnapshot?: string | null;
  unitPriceSnapshot: number;
  quantity: number;
  subtotal: number;
  snapshottedAt?: IsoDateString | null;
}

export interface CheckoutResult {
  id: string;
  buyerId: string;
  requestStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  simulatedPaymentMethod: string;
  items: CheckoutOrderItem[];
  totalValue: number;
  createdAt: IsoDateString;
}

export interface CheckoutInput {
  paymentMethod: PaymentMethod;
  expectedTotal?: number;
  simulateFailure?: boolean;
}
