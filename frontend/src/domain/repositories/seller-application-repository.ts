import type {
  SellerApplicationInput,
  SellerApplicationResult,
} from "../entities/seller-application";

export interface SellerApplicationRepository {
  apply(input: SellerApplicationInput): Promise<SellerApplicationResult>;
  getMine(): Promise<SellerApplicationResult | null>;
}
