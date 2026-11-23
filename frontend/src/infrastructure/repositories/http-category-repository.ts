import type { Category } from "@/domain/entities/category";
import type { CategoryRepository } from "@/domain/repositories/category-repository";
import type { HttpClient } from "../http/http-client";

export class HttpCategoryRepository implements CategoryRepository {
  constructor(private readonly http: HttpClient) {}

  list(): Promise<Category[]> {
    return this.http.get<Category[]>("/v1/categories");
  }
}
