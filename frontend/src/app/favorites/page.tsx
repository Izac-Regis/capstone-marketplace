import type { Metadata } from "next";
import { FavoritesView } from "@/presentation/views/favorites/favorites-view";

export const metadata: Metadata = { title: "Favoritos" };

export default function FavoritesPage() {
  return <FavoritesView />;
}
