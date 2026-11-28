import type {
  SellerApplicationInput,
  SellerApplicationResult,
} from "@/domain/entities/seller-application";
import type { SellerApplicationRepository } from "@/domain/repositories/seller-application-repository";
import type { HttpClient } from "../http/http-client";

export class HttpSellerApplicationRepository implements SellerApplicationRepository {
  constructor(private readonly http: HttpClient) {}

  apply(input: SellerApplicationInput): Promise<SellerApplicationResult> {
    return this.http.post<SellerApplicationResult>("/api/seller-application", { body: input });
  }

  getMine(): Promise<SellerApplicationResult | null> {
    return this.http.get<SellerApplicationResult | null>("/api/seller-application");
  }
}
