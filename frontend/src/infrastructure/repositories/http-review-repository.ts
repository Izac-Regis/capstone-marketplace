import type { Page } from "@/domain/entities/common";
import type { CreateReviewInput, Review } from "@/domain/entities/review";
import type { ReviewRepository } from "@/domain/repositories/review-repository";
import type { HttpClient } from "../http/http-client";

export class HttpReviewRepository implements ReviewRepository {
  constructor(private readonly http: HttpClient) {}

  listByProduct(productId: string, page = 0, size = 20, sort = "createdAt,desc"): Promise<Page<Review>> {
    return this.http.get<Page<Review>>(`/v1/products/${encodeURIComponent(productId)}/reviews`, {
      query: { page, size, sort },
    });
  }

  create(productId: string, input: CreateReviewInput): Promise<Review> {
    return this.http.post<Review>(`/v1/products/${encodeURIComponent(productId)}/reviews`, {
      body: input,
    });
  }

  async addRelevance(reviewId: string): Promise<void> {
    await this.http.put<void>(`/v1/reviews/${encodeURIComponent(reviewId)}/relevance`);
  }

  async removeRelevance(reviewId: string): Promise<void> {
    await this.http.delete<void>(`/v1/reviews/${encodeURIComponent(reviewId)}/relevance`);
  }
}
