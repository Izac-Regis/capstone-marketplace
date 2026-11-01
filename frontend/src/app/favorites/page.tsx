import type { Metadata } from "next";
import { PlaceholderPage } from "@/presentation/views/common/placeholder-page";

export const metadata: Metadata = { title: "Favoritos" };

export default function FavoritesPage() {
  return (
    <PlaceholderPage
      title="Favoritos"
      route="/favorites"
      description="Lista paginada de produtos favoritos do usuário autenticado."
      checklist={[
        "Criar o ViewModel use-favorites com container.favorites.",
        "Implementar paginação (page/size) com PageResponse.",
        "Adicionar ação de remover favorito com atualização otimista.",
      ]}
    />
  );
}
