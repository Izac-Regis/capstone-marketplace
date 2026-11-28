import type { Page } from "@/domain/entities/common";
import type { SellerApplicationResult } from "@/domain/entities/seller-application";
import type {
  AdminSellerApplicationListQuery,
  AdminSellerApplicationRepository,
} from "@/domain/repositories/admin-seller-application-repository";

export class AdminSellerApplicationUseCases {
  constructor(private readonly repository: AdminSellerApplicationRepository) {}

  list(query: AdminSellerApplicationListQuery): Promise<Page<SellerApplicationResult>> {
    return this.repository.list(query);
  }

  approve(id: string): Promise<SellerApplicationResult> {
    return this.repository.approve(id);
  }

  reject(id: string, reason?: string): Promise<SellerApplicationResult> {
    return this.repository.reject(id, reason);
  }
}
