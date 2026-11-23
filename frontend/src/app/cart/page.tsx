import type { Metadata } from "next";
import { PlaceholderPage } from "@/presentation/views/common/placeholder-page";

export const metadata: Metadata = { title: "Carrinho" };

export default function CartPage() {
  return (
    <PlaceholderPage
      title="Carrinho"
      route="/cart"
      description="Rota protegida: o proxy redireciona para a página de login quando não há sessão autenticada."
      checklist={[
        "Criar o ViewModel do carrinho com consultas e mutações de itens.",
        "Listar itens, alterar quantidade e remover produtos.",
        "Exibir o total e o botão de finalização da compra.",
        "Atualizar os dados do carrinho após cada alteração.",
      ]}
    />
  );
}
