import type { SellerApplicationInput, SellerApplicationResult } from "@/domain/entities/seller-application";
import type { SellerApplicationRepository } from "@/domain/repositories/seller-application-repository";

export class SellerApplicationUseCases {
  constructor(private readonly repository: SellerApplicationRepository) {}

  apply(input: SellerApplicationInput): Promise<SellerApplicationResult> {
    return this.repository.apply(input);
  }

  getMine(): Promise<SellerApplicationResult | null> {
    return this.repository.getMine();
  }
}
