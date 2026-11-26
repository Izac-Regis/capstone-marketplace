import type { Page } from "@/domain/entities/common";
import type { CreateReviewInput, Review } from "@/domain/entities/review";
import type { ReviewRepository } from "@/domain/repositories/review-repository";

export class ReviewUseCases {
  constructor(private readonly repository: ReviewRepository) {}

  listByProduct(productId: string, page?: number, size?: number, sort?: string): Promise<Page<Review>> {
    return this.repository.listByProduct(productId, page, size, sort);
  }

  create(productId: string, input: CreateReviewInput): Promise<Review> {
    return this.repository.create(productId, input);
  }

  addRelevance(reviewId: string): Promise<void> {
    return this.repository.addRelevance(reviewId);
  }

  removeRelevance(reviewId: string): Promise<void> {
    return this.repository.removeRelevance(reviewId);
  }
}
