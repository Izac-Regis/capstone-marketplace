import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/domain/entities/order";

const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: "Aguardando confirmação",
  CONFIRMED: "Confirmado",
  SHIPPED: "A caminho",
  DELIVERED: "Entregue",
  CANCELLED: "Cancelado",
};

const paymentStatusLabels: Record<PaymentStatus, string> = {
  PENDING: "Aguardando pagamento",
  APPROVED: "Aprovado",
  REJECTED: "Recusado",
};

const paymentMethodLabels: Record<PaymentMethod, string> = {
  CREDIT_CARD_MOCK: "Cartão de crédito (simulado)",
  CREDIT_CARD: "Cartão de crédito",
  DEBIT_CARD: "Cartão de débito",
  PIX: "Pix",
  BOLETO: "Boleto bancário",
};

export function formatOrderStatus(status: string): string {
  return orderStatusLabels[status as OrderStatus] ?? "Status indisponível";
}

export function formatPaymentStatus(status: string): string {
  return paymentStatusLabels[status as PaymentStatus] ?? "Status indisponível";
}

export function formatPaymentMethod(method: string): string {
  return paymentMethodLabels[method as PaymentMethod] ?? "Forma de pagamento não informada";
}
