import type { Metadata } from "next";
import { PlaceholderPage } from "@/presentation/views/common/placeholder-page";

export const metadata: Metadata = { title: "Detalhe do produto" };

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;

  return (
    <PlaceholderPage
      title="Detalhe do produto"
      route={`/products/${productId}`}
      description="Página pública de produto, com avaliações e ações de carrinho/favorito."
      checklist={[
        "Buscar o produto com getServerContainer().products.getById(productId).",
        "Buscar avaliações com getServerContainer().reviews.listByProduct(productId).",
        "Criar o ViewModel use-add-to-cart para as ações autenticadas.",
        "Tratar productId inválido com notFound().",
      ]}
    />
  );
}
