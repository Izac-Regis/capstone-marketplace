import type { Metadata } from "next";
import { SellerOrderDetailView } from "@/presentation/views/seller/seller-order-detail-view";

export const metadata: Metadata = { title: "Detalhes do pedido recebido" };

export default async function SellerOrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <SellerOrderDetailView orderId={orderId} />;
}
