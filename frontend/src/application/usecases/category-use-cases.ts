import type { Category } from "@/domain/entities/category";
import type { CategoryRepository } from "@/domain/repositories/category-repository";

export class CategoryUseCases {
  constructor(private readonly repository: CategoryRepository) {}

  list(): Promise<Category[]> {
    return this.repository.list();
  }
}
