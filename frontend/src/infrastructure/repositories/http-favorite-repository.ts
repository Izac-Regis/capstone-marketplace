import type { Page } from "@/domain/entities/common";
import type { FavoriteItem } from "@/domain/entities/favorite";
import type { FavoriteRepository } from "@/domain/repositories/favorite-repository";
import type { HttpClient } from "../http/http-client";

export class HttpFavoriteRepository implements FavoriteRepository {
  constructor(private readonly http: HttpClient) {}

  list(page = 0, size = 20): Promise<Page<FavoriteItem>> {
    return this.http.get<Page<FavoriteItem>>("/v1/users/me/favorites", {
      query: { page, size },
    });
  }

  async add(productId: string): Promise<void> {
    await this.http.put<void>(`/v1/users/me/favorites/${encodeURIComponent(productId)}`);
  }

  async remove(productId: string): Promise<void> {
    await this.http.delete<void>(`/v1/users/me/favorites/${encodeURIComponent(productId)}`);
  }
}
