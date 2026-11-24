import type { Metadata } from "next";
import { OrderDetailView } from "@/presentation/views/orders/order-detail-view";

export const metadata: Metadata = { title: "Detalhes do Pedido" };

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <OrderDetailView orderId={orderId} />;
}
