import type { Metadata } from "next";
import { SellerProductsView } from "@/presentation/views/seller/seller-products-view";

export const metadata: Metadata = { title: "Painel do vendedor" };

export default function SellerProductsPage() {
  return <SellerProductsView />;
}
