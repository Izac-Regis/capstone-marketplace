import type { Metadata } from "next";
import { SellerOrdersView } from "@/presentation/views/seller/seller-orders-view";

export const metadata: Metadata = { title: "Pedidos recebidos" };

export default function SellerOrdersPage() {
  return <SellerOrdersView />;
}
