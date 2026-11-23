import type { Metadata } from "next";
import { CartView } from "@/presentation/views/cart/cart-view";

export const metadata: Metadata = { title: "Carrinho" };

export default function CartPage() {
  return <CartView />;
}
