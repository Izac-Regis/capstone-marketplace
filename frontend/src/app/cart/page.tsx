import type { Metadata } from "next";
import { PlaceholderPage } from "@/presentation/views/common/placeholder-page";

export const metadata: Metadata = { title: "Carrinho" };

export default function CartPage() {
  return (
    <PlaceholderPage
      title="Carrinho"
      route="/cart"
      description="Rota protegida: o proxy redireciona para /login quando não há cookie de sessão."
      checklist={[
        "Criar o ViewModel use-cart com useQuery/useMutation (container.cart).",
        "Listar itens, alterar quantidade e remover.",
        "Exibir total e botão de checkout.",
        "Invalidar a query do carrinho após cada mutação.",
      ]}
    />
  );
}
