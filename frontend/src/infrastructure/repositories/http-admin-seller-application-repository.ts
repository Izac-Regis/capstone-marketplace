import type { Page } from "@/domain/entities/common";
import type {
  SellerApplicationResult,
} from "@/domain/entities/seller-application";
import type {
  AdminSellerApplicationListQuery,
  AdminSellerApplicationRepository,
} from "@/domain/repositories/admin-seller-application-repository";
import type { HttpClient } from "../http/http-client";

export class HttpAdminSellerApplicationRepository implements AdminSellerApplicationRepository {
  constructor(private readonly http: HttpClient) {}

  list({ status, page, size }: AdminSellerApplicationListQuery): Promise<Page<SellerApplicationResult>> {
    return this.http.get<Page<SellerApplicationResult>>("/v1/admin/seller-applications", {
      query: { status, page, size },
    });
  }

  approve(id: string): Promise<SellerApplicationResult> {
    return this.http.patch<SellerApplicationResult>(
      `/v1/admin/seller-applications/${encodeURIComponent(id)}/approve`,
    );
  }

  reject(id: string, reason?: string): Promise<SellerApplicationResult> {
    const trimmedReason = reason?.trim();
    return this.http.patch<SellerApplicationResult>(
      `/v1/admin/seller-applications/${encodeURIComponent(id)}/reject`,
      trimmedReason ? { body: { reason: trimmedReason } } : undefined,
    );
  }
}
