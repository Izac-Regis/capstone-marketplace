import type { Metadata } from "next";
import { ProductFormView } from "@/presentation/views/seller/product-form-view";

export const metadata: Metadata = {
  title: "Cadastrar Produto | NS Norde Shopping",
  description: "Cadastre e anuncie seu produto no marketplace Capstone.",
};

export default function NewProductPage() {
  return <ProductFormView />;
}

