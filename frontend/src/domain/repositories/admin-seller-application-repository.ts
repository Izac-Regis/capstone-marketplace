import type { Page } from "../entities/common";
import type {
  SellerApplicationResult,
  SellerApplicationStatus,
} from "../entities/seller-application";

export interface AdminSellerApplicationListQuery {
  status?: SellerApplicationStatus;
  page: number;
  size: number;
}

export interface AdminSellerApplicationRepository {
  list(query: AdminSellerApplicationListQuery): Promise<Page<SellerApplicationResult>>;
  approve(id: string): Promise<SellerApplicationResult>;
  reject(id: string, reason?: string): Promise<SellerApplicationResult>;
}
