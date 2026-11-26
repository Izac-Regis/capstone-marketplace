import type { IsoDateString } from "./common";

export interface ReviewAuthor {
  id: string;
  name: string;
}

export interface Review {
  id: string;
  productId: string;
  author: ReviewAuthor;
  rate: number;
  comment: string | null;
  relevant: number;
  votedByUser: boolean;
  createdAt: IsoDateString;
}

// o backend também aceita "rate" e "rating"
export interface CreateReviewInput {
  nota: number;
  comment?: string | null;
}
