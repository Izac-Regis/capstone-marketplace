import type { Page } from "@/domain/entities/common";
import type { FavoriteItem } from "@/domain/entities/favorite";
import type { FavoriteRepository } from "@/domain/repositories/favorite-repository";

export class FavoriteUseCases {
  constructor(private readonly repository: FavoriteRepository) {}

  list(page?: number, size?: number): Promise<Page<FavoriteItem>> {
    return this.repository.list(page, size);
  }

  add(productId: string): Promise<void> {
    return this.repository.add(productId);
  }

  remove(productId: string): Promise<void> {
    return this.repository.remove(productId);
  }
}
