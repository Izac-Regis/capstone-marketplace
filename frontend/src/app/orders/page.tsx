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
        "Criar o ViewModel para listar os pedidos do comprador.",
        "Exibir os itens, valores e datas de cada pedido.",
        "Criar a página de detalhes do pedido.",
        "Exibir o status do pedido e do pagamento com indicadores visuais.",
      ]}
    />
  );
}
