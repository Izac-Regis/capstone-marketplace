import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { FilterModal } from "./filter-modal";

vi.mock("@/presentation/viewmodels/use-categories", () => ({
  useCategories: () => ({ categories: [], isLoading: false }),
}));

describe("FilterModal", () => {
  it("oferece seleção de nota mínima por estrelas", () => {
    const html = renderToString(
      createElement(FilterModal, {
        onClose: () => {},
        selectedCategory: null,
        onCategoryChange: () => {},
        minPrice: null,
        maxPrice: null,
        onPriceChange: () => {},
        minRating: 4,
        onRatingChange: () => {},
        onReset: () => {},
      }),
    );

    expect(html).toContain("Avaliação");
    expect(html).toContain("Filtrar por nota mínima");
    expect(html.match(/aria-label="Nota \d estrelas"/g) ?? []).toHaveLength(5);
    expect(html).toContain("a partir de 4 estrelas");
    expect(html).toContain('data-rating="4.0"');
  });
});
