import type { Metadata } from "next";
import { PlaceholderPage } from "@/presentation/views/common/placeholder-page";

export const metadata: Metadata = { title: "Pedidos" };

export default function OrdersPage() {
  return (
    <PlaceholderPage
      title="Meus pedidos"
      route="/orders"
      description="Histórico de pedidos do comprador autenticado."
      checklist={[
        "Criar o ViewModel use-buyer-orders com container.orders.listBuyerOrders.",
        "Lembrar que o campo de itens do backend chama-se `itens`.",
        "Criar a rota /orders/[requestId] para o detalhe.",
        "Exibir requestStatus e paymentStatus com badges.",
      ]}
    />
  );
}
