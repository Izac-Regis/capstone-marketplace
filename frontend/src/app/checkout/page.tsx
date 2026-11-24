import type { Metadata } from "next";
import { CheckoutView } from "@/presentation/views/checkout/checkout-view";

export const metadata: Metadata = { title: "Revisão e Pagamento" };

export default function CheckoutPage() {
  return <CheckoutView />;
}
