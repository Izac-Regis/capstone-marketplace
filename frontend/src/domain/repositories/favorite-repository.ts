import type { Page } from "../entities/common";
import type { FavoriteItem } from "../entities/favorite";

export interface FavoriteRepository {
  list(page?: number, size?: number): Promise<Page<FavoriteItem>>;
  add(productId: string): Promise<void>;
  remove(productId: string): Promise<void>;
}
