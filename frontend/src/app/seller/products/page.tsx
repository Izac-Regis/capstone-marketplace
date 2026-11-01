import type { Metadata } from "next";
import { PlaceholderPage } from "@/presentation/views/common/placeholder-page";

export const metadata: Metadata = { title: "Painel do vendedor" };

export default function SellerProductsPage() {
  return (
    <PlaceholderPage
      title="Painel do vendedor"
      route="/seller/products"
      description="Área restrita a usuários com papel SELLER para cadastrar e editar produtos."
      checklist={[
        "Proteger a rota também por papel (além do cookie) na View/Server Component.",
        "Criar o ViewModel use-seller-products com create/update/patch.",
        "Reaproveitar o formulário de produto para criar e editar.",
        "Tratar 403 com mensagem específica.",
      ]}
    />
  );
}
