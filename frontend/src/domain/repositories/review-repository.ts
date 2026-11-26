import type { Page } from "../entities/common";
import type { CreateReviewInput, Review } from "../entities/review";

export interface ReviewRepository {
  listByProduct(productId: string, page?: number, size?: number, sort?: string): Promise<Page<Review>>;
  // exige compra confirmada
  create(productId: string, input: CreateReviewInput): Promise<Review>;
  addRelevance(reviewId: string): Promise<void>;
  removeRelevance(reviewId: string): Promise<void>;
}
