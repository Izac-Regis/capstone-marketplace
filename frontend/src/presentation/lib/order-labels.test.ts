import { describe, expect, it } from "vitest";
import {
  formatOrderStatus,
  formatPaymentMethod,
  formatPaymentStatus,
} from "./order-labels";

describe("rótulos amigáveis de pedidos", () => {
  it("traduz os status do pedido", () => {
    expect(formatOrderStatus("PENDING")).toBe("Aguardando confirmação");
    expect(formatOrderStatus("CONFIRMED")).toBe("Confirmado");
    expect(formatOrderStatus("SHIPPED")).toBe("A caminho");
    expect(formatOrderStatus("DELIVERED")).toBe("Entregue");
    expect(formatOrderStatus("CANCELLED")).toBe("Cancelado");
  });

  it("traduz os status do pagamento", () => {
    expect(formatPaymentStatus("PENDING")).toBe("Aguardando pagamento");
    expect(formatPaymentStatus("APPROVED")).toBe("Aprovado");
    expect(formatPaymentStatus("REJECTED")).toBe("Recusado");
  });

  it("traduz as formas de pagamento", () => {
    expect(formatPaymentMethod("CREDIT_CARD_MOCK")).toBe("Cartão de crédito (simulado)");
    expect(formatPaymentMethod("CREDIT_CARD")).toBe("Cartão de crédito");
    expect(formatPaymentMethod("DEBIT_CARD")).toBe("Cartão de débito");
    expect(formatPaymentMethod("PIX")).toBe("Pix");
    expect(formatPaymentMethod("BOLETO")).toBe("Boleto bancário");
  });

  it("usa fallback para valores desconhecidos", () => {
    expect(formatOrderStatus("UNKNOWN")).toBe("Status indisponível");
    expect(formatPaymentStatus("UNKNOWN")).toBe("Status indisponível");
    expect(formatPaymentMethod("UNKNOWN")).toBe("Forma de pagamento não informada");
  });
});
